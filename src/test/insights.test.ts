import { describe, expect, it } from "vitest";

import { computeInsights, readiness } from "@/lib/insights";

describe("readiness", () => {
  const t = (date: string, completed: boolean) => ({ date, completed });
  it("is behind when fewer sessions are done than should be by today", () => {
    expect(readiness({ completed: false }, [t("2026-12-28", false), t("2026-12-29", true), t("2026-12-31", false)], "2026-12-29")).toBe("behind");
  });
  it("is on track when every session up to today is done", () => {
    expect(readiness({ completed: false }, [t("2026-12-28", true), t("2026-12-31", false)], "2026-12-29")).toBe("ontrack");
  });
  it("is open without sessions and done when the homework is finished", () => {
    expect(readiness({ completed: false }, [], "2026-12-29")).toBe("open");
    expect(readiness({ completed: true }, [], "2026-12-29")).toBe("done");
  });
});

describe("computeInsights", () => {
  it("counts the completion rate and the hour most tasks are ticked off", () => {
    const task = (date: string, completed: boolean, at: string | null) => ({
      homeworkId: "h1", date, completed, completedAt: at, snoozed: false, subject: "math",
    });
    const r = computeInsights(
      [task("2026-12-28", true, "2026-12-28T16:10:00"), task("2026-12-28", true, "2026-12-28T16:40:00"), task("2026-12-29", false, null), task("2026-12-29", true, "2026-12-29T19:00:00")],
      [],
      "2026-12-29",
      "2026-12-28",
      "2027-01-03",
    );
    expect(r.overallRate).toBe(75);
    expect(r.bestHour).toEqual({ hour: 16, count: 2 });
    expect(r.bestWeekday).toEqual({ wd: 1, rate: 100 });
    expect(r.worstWeekday).toEqual({ wd: 2, rate: 50 });
  });
});
