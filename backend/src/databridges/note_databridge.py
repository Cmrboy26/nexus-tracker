import database
from models.note_model import Note, NoteCreate
from datetime import datetime, date


def create_note(user_id: str, content: str) -> Note:
    now = datetime.now().isoformat()
    database.execute_query(
        "INSERT INTO notes (user_id, content, created_at) VALUES (?, ?, ?)",
        (user_id, content, now)
    )
    return get_today_notes(user_id)[-1]


def get_today_notes(user_id: str) -> list[Note]:
    today = date.today().isoformat()
    rows = database.fetch_all(
        "SELECT id, user_id, content, created_at FROM notes WHERE user_id = ? AND date(created_at) = ?",
        (user_id, today)
    )
    return [
        Note(
            id=row[0],
            user_id=row[1],
            content=row[2],
            created_at=datetime.fromisoformat(row[3])
        )
        for row in rows
    ]
