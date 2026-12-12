import type { paths } from "~/models/api.generated";

type Note = paths["/notes"]["post"]["responses"][200]["content"]["application/json"];
type NoteCreate = paths["/notes"]["post"]["requestBody"]["content"]["application/json"];
type TodayNotes = paths["/notes/today"]["get"]["responses"][200]["content"]["application/json"];

/** A note paired with the time it was logged, ready for display. */
export type TimedNote = {
    content: string;
    time: Date;
};

/** Turns the API timestamp into a Date, falling back to `now` if unparseable. */
export function toTimedNote(note: Note): TimedNote {
    const parsed = new Date(note.created_at);
    return { content: note.content, time: isNaN(parsed.getTime()) ? new Date() : parsed };
}

export type { Note, NoteCreate, TodayNotes };