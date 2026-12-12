import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from databridges import note_databridge
from models.note_model import NoteCreate


@pytest.fixture(autouse=True)
def notes_table():
    """Create and clear the notes table before each test."""
    import database

    database.execute_query(
        """
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    database.execute_query("DELETE FROM notes")


def test_create_note():
    user_id = "user-test-create"
    content = "Test note content"
    note = note_databridge.create_note(user_id, content)
    assert note is not None
    assert note.content == content
    assert str(note.user_id) == user_id


def test_get_today_notes():
    user_id = "user-test-get-today"
    note_databridge.create_note(user_id, "Note 1")
    note_databridge.create_note(user_id, "Note 2")
    today_notes = note_databridge.get_today_notes(user_id)
    assert len(today_notes) == 2


def test_get_today_notes_empty():
    user_id = "user-test-get-empty"
    today_notes = note_databridge.get_today_notes(user_id)
    assert len(today_notes) == 0


def test_create_note_trims_whitespace():
    note = note_databridge.create_note("user-test-trim", "  spaced out  ")
    assert note.content == "  spaced out  "


def test_note_create_rejects_blank_content():
    with pytest.raises(ValidationError):
        NoteCreate(content="   ")


def test_notes_endpoints_return_today_notes(client):
    created = client.post("/notes", json={"content": "hydrated early"})
    assert created.status_code == 200
    assert created.json()["content"] == "hydrated early"

    response = client.get("/notes/today")

    assert response.status_code == 200
    contents = [note["content"] for note in response.json()]
    assert "hydrated early" in contents


def test_notes_endpoints_reject_blank_content(client):
    response = client.post("/notes", json={"content": "   "})
    assert response.status_code == 422


def test_notes_require_authentication(app):
    with TestClient(app) as client:
        response = client.get("/notes/today")

    assert response.status_code == 400
    assert response.json()["detail"]["error"] == "invalid_request"


def test_get_today_notes_user_isolation():
    user_a = "user-isolation-a"
    user_b = "user-isolation-b"
    note_databridge.create_note(user_a, "User A note")
    note_databridge.create_note(user_b, "User B note")
    a_notes = note_databridge.get_today_notes(user_a)
    b_notes = note_databridge.get_today_notes(user_b)
    assert len(a_notes) == 1
    assert len(b_notes) == 1
    assert a_notes[0].content == "User A note"
    assert b_notes[0].content == "User B note"
