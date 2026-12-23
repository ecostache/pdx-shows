import { connection } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./page";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/data/events.json", () => ({
  default: [
    { date: "2026-08-06", venue: "Holocene", title: "Thursday Show" },
    { date: "2026-08-07", venue: "Holocene", title: "Friday Show" },
  ],
}));

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("Home", () => {
  it("renders upcoming shows for each request's Portland date", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-07T06:59:00Z"));
    const beforeMidnight = renderToStaticMarkup(await Home());
    expect(beforeMidnight).toContain("Thursday Show");
    expect(beforeMidnight).toContain("Friday Show");

    vi.setSystemTime(new Date("2026-08-07T07:01:00Z"));
    const afterMidnight = renderToStaticMarkup(await Home());
    expect(afterMidnight).not.toContain("Thursday Show");
    expect(afterMidnight).toContain("Friday Show");
    expect(connection).toHaveBeenCalledTimes(2);
  });

  it("shows the empty state after the last listing expires", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-08T07:00:00Z"));
    expect(renderToStaticMarkup(await Home())).toContain("Check back soon for upcoming shows.");
  });
});
