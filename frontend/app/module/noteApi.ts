type AuthFetch = (path: string, options?: RequestInit) => Promise<Response>;

import type { Note } from "~/models/note";

export async function createNote(authFetch: AuthFetch, content: string, signal?: AbortSignal) {
    const response = await authFetch("/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        signal,
    });
    if (!response.ok) throw new Error("Unable to save note.");
    const data: Note = await response.json();
    return data;
}

export async function getTodayNotes(authFetch: AuthFetch, signal?: AbortSignal) {
    const response = await authFetch("/notes/today", { signal });
    if (!response.ok) throw new Error("Unable to load today's notes.");
    const data: Note[] = await response.json();
    return data;
}