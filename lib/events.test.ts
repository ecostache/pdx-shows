import { describe, expect, it } from "vitest";
import {
  filterEvents,
  isDateOnly,
  parseEvents,
  upcomingDateSelection,
} from "./events";

describe("event data", () => {
  it("clips active ranges and expires past selections without mutating them", () => {
    const selection = { from: "2026-08-06", to: "2026-08-08" };
    expect(upcomingDateSelection(selection, "2026-08-07")).toEqual({
      from: "2026-08-07", to: "2026-08-08",
    });
    expect(upcomingDateSelection(selection, "2026-08-08")).toEqual({
      from: "2026-08-08", to: "2026-08-08",
    });
    expect(upcomingDateSelection(selection, "2026-08-09")).toBeUndefined();
    expect(selection.from).toBe("2026-08-06");
  });

  it("validates calendar dates and rejects invalid event URLs", () => {
    expect(isDateOnly("2026-02-28")).toBe(true);
    expect(isDateOnly("2026-02-29")).toBe(false);
    expect(isDateOnly("2026-08-06T00:00:00")).toBe(false);
    expect(() => parseEvents([{ date: "2026-13-01", venue: "A", title: "B" }])).toThrow(
      "invalid date",
    );
    expect(() =>
      parseEvents([{ date: "2026-08-07", venue: "A", title: "B", url: "https://" }]),
    ).toThrow("invalid URL");
    expect(() =>
      parseEvents([{ date: "2026-08-07", venue: "A", title: "B", url: 42 }]),
    ).toThrow("invalid URL");
  });

  it("enforces the minimum date even when the selected range starts earlier", () => {
    const events = [
      { date: "2026-08-07", venue: "A", title: "First" },
      { date: "2026-08-08", venue: "B", title: "Second" },
      { date: "2026-08-09", venue: "A", title: "Third" },
    ];

    expect(
      filterEvents(events, new Set(["A"]), "2026-08-08", {
        from: "2026-08-07",
        to: "2026-08-09",
      }).map((event) => event.title),
    ).toEqual(["Third"]);
  });
});
