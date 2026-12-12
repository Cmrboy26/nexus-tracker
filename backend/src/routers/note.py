from fastapi import APIRouter, HTTPException
from auth import auth0, RequiredAppUser
from fastapi import Depends, Request, Response
from typing import Annotated
from databridges import note_databridge
from pydantic import BaseModel
from models.note_model import Note, NoteCreate

router = APIRouter()
router.dependencies = [Depends(auth0.require_auth())]


@router.post("/notes", response_model=Note)
async def create_note(user: RequiredAppUser, body: NoteCreate, response: Response):
    if user is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    note = note_databridge.create_note(str(user.id), body.content)
    return note


@router.get("/notes/today", response_model=list[Note])
async def get_today_notes(user: RequiredAppUser, response: Response):
    if user is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return note_databridge.get_today_notes(str(user.id))
