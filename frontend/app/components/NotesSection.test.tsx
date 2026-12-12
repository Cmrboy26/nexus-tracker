import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authFetch = vi.fn();

vi.mock("@auth0/auth0-react", () => ({
  useAuth0: () => ({ isAuthenticated: true, user: { sub: "user-1" } }),
}));

vi.mock("~/hooks/useAuthFetch", () => ({
  useAuthFetch: () => authFetch,
}));

const { NotesSection } = await import("./NotesSection");

function jsonResponse(body: unknown) {
  return Promise.resolve({ ok: true, json: async () => body });
}

beforeEach(() => {
  authFetch.mockReset();
});

afterEach(cleanup);

describe("NotesSection", () => {
  it("shows the notes submitted today", async () => {
    authFetch.mockImplementation((path: string) =>
      path === "/notes/today"
        ? jsonResponse([{ id: 1, user_id: "user-1", content: "hydrated", created_at: "2026-12-12T08:30:00" }])
        : jsonResponse({})
    );

    render(<NotesSection />);

    await waitFor(() => {
      expect(screen.getByText("hydrated")).toBeTruthy();
    });
    expect(screen.getByText(/Today’s notes \(1\)/)).toBeTruthy();
  });

  it("shows an empty state when there are no notes yet", async () => {
    authFetch.mockImplementation((path: string) =>
      path === "/notes/today" ? jsonResponse([]) : jsonResponse({})
    );

    render(<NotesSection />);

    await waitFor(() => {
      expect(screen.getByText("No notes yet today.")).toBeTruthy();
    });
  });

  it("submits a new note and appends it to today's list", async () => {
    const user = userEvent.setup();
    authFetch.mockImplementation((path: string, options?: RequestInit) =>
      path === "/notes"
        ? jsonResponse({ id: 2, user_id: "user-1", content: "stretch", created_at: "2026-12-12T09:15:00" })
        : jsonResponse([{ id: 1, user_id: "user-1", content: "hydrated", created_at: "2026-12-12T08:30:00" }])
    );

    render(<NotesSection />);
    await waitFor(() => expect(screen.getByText("hydrated")).toBeTruthy());

    await user.type(screen.getByLabelText("Note"), "stretch");
    await user.click(screen.getByRole("button", { name: "Add Note" }));

    await waitFor(() => expect(screen.getByText("stretch")).toBeTruthy());
    expect(authFetch).toHaveBeenCalledWith(
      "/notes",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ content: "stretch" }),
      })
    );
    expect(screen.getByLabelText("Note")).toBeTruthy();
    expect((screen.getByLabelText("Note") as HTMLTextAreaElement).value).toBe("");
  });

  it("surfaces load failures", async () => {
    authFetch.mockImplementation((path: string) =>
      path === "/notes/today" ? Promise.resolve({ ok: false }) : jsonResponse({})
    );

    render(<NotesSection />);

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe("Unable to load today's notes.");
    });
  });
});