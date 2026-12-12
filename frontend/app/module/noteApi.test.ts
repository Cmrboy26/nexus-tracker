import { describe, expect, it, vi } from "vitest";
import { createNote, getTodayNotes } from "./noteApi";

describe("createNote", () => {
  it("posts the note content and returns the saved note", async () => {
    const note = { id: 1, user_id: "user-1", content: "hydrated", created_at: "2026-12-12T08:30:00" };
    const authFetch = vi.fn().mockResolvedValue({ ok: true, json: async () => note });
    const signal = new AbortController().signal;

    await expect(createNote(authFetch, "hydrated", signal)).resolves.toEqual(note);
    expect(authFetch).toHaveBeenCalledWith("/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "hydrated" }),
      signal,
    });
  });

  it("rejects unsuccessful responses", async () => {
    const authFetch = vi.fn().mockResolvedValue({ ok: false });

    await expect(createNote(authFetch, "hydrated")).rejects.toThrow("Unable to save note.");
  });
});

describe("getTodayNotes", () => {
  it("requests and returns today's notes", async () => {
    const notes = [{ id: 1, user_id: "user-1", content: "hydrated", created_at: "2026-12-12T08:30:00" }];
    const authFetch = vi.fn().mockResolvedValue({ ok: true, json: async () => notes });
    const signal = new AbortController().signal;

    await expect(getTodayNotes(authFetch, signal)).resolves.toEqual(notes);
    expect(authFetch).toHaveBeenCalledWith("/notes/today", { signal });
  });

  it("rejects unsuccessful responses", async () => {
    const authFetch = vi.fn().mockResolvedValue({ ok: false });

    await expect(getTodayNotes(authFetch)).rejects.toThrow("Unable to load today's notes.");
  });
});