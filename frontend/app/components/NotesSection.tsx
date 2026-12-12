import { useCallback, useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";

import { Button } from "~/components/Button";
import { IconSection } from "~/components/IconSection";
import { SectionDropdown, SectionTitle, closeSectionDropdown } from "~/components/Sections";
import { useAuthFetch } from "~/hooks/useAuthFetch";
import { createNote, getTodayNotes } from "~/module/noteApi";
import { toTimedNote, type TimedNote } from "~/models/note";

function formatTime(time: Date) {
  return time.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

/**
 * "Extra notes" panel: lets the user attach arbitrary notes (with a time) and
 * shows the notes they submitted today, fetched from the backend.
 */
export function NotesSection() {
  const authFetch = useAuthFetch();
  const { isAuthenticated, user } = useAuth0();

  const [notes, setNotes] = useState<TimedNote[]>([]);
  const [draft, setDraft] = useState("");
  const [noteTime, setNoteTime] = useState(() => new Date());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const subject = user?.sub;

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const fetched = await getTodayNotes(authFetch, signal);
    if (!signal?.aborted) setNotes(fetched.map(toTimedNote));
  }, [authFetch]);

  useEffect(() => {
    setNotes([]);
    setError(null);
    if (!isAuthenticated || !subject) return;

    const controller = new AbortController();
    refresh(controller.signal).catch((err) => {
      if (!controller.signal.aborted) {
        setError(err instanceof Error ? err.message : "Unable to load today's notes.");
      }
    });
    return () => controller.abort();
  }, [authFetch, isAuthenticated, refresh, subject]);

  function submitNote(event: React.MouseEvent<HTMLButtonElement>) {
    const content = draft.trim();
    if (!content || saving) return;

    setSaving(true);
    setError(null);
    createNote(authFetch, content)
      .then((note) => {
        setNotes((previous) => [...previous, toTimedNote(note)].sort(
          (a, b) => a.time.getTime() - b.time.getTime()
        ));
        setDraft("");
        closeSectionDropdown(event.currentTarget);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Unable to save note.");
      })
      .finally(() => setSaving(false));
  }

  return (
    <IconSection image="/icons/report.svg">
      <SectionDropdown summary={<SectionTitle>Extra Notes</SectionTitle>}>
        <label>
          <p>Note</p>
          <textarea
            aria-label="Note"
            value={draft}
            placeholder="Anything worth remembering"
            rows={3}
            className="border rounded-lg p-2 w-full bg-white dark:bg-gray-900 dark:text-white"
            onChange={(event) => setDraft(event.target.value)}
          />
        </label>
        <p>
          At time:&nbsp;
          <input
            type="time"
            aria-label="Note time"
            value={`${String(noteTime.getHours()).padStart(2, "0")}:${String(noteTime.getMinutes()).padStart(2, "0")}`}
            onChange={(event) => {
              if (!event.target.value) return;
              const [hours, minutes] = event.target.value.split(":").map(Number);
              const next = new Date(noteTime);
              next.setHours(hours);
              next.setMinutes(minutes);
              setNoteTime(next);
            }}
          />
        </p>
        <Button className="w-full" disabled={saving || !draft.trim()} onClick={submitNote}>
          {saving ? "Saving…" : "Add Note"}
        </Button>

        {error && <p role="alert">{error}</p>}

        <p className="font-semibold mt-2">
          Today&rsquo;s notes
          {notes.length > 0 ? ` (${notes.length})` : ""}
        </p>
        {notes.length === 0 ? (
          <p className="text-sm">No notes yet today.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {notes.map((note, index) => (
              <li key={`${note.time.toISOString()}-${index}`} className="flex gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                  {formatTime(note.time)}
                </span>
                <span className="whitespace-pre-wrap">{note.content}</span>
              </li>
            ))}
          </ul>
        )}
      </SectionDropdown>
    </IconSection>
  );
}

export default NotesSection;