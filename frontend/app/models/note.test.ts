import { describe, expect, it } from "vitest";
import { toTimedNote } from "./note";

describe("toTimedNote", () => {
  it("pairs the note content with its parsed time", () => {
    const timed = toTimedNote({
      id: 1,
      user_id: "user-1",
      content: "hydrated",
      created_at: "2026-12-12T08:30:00",
    });

    expect(timed.content).toBe("hydrated");
    expect(timed.time.getHours()).toBe(8);
    expect(timed.time.getMinutes()).toBe(30);
  });

  it("falls back to the current time for unparseable timestamps", () => {
    const timed = toTimedNote({
      id: 1,
      user_id: "user-1",
      content: "hydrated",
      created_at: "not-a-date",
    });

    expect(timed.content).toBe("hydrated");
    expect(Number.isNaN(timed.time.getTime())).toBe(false);
  });
});