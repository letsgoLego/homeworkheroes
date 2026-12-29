import { describe, expect, it } from "vitest";

import { computeProgress } from "@/lib/progress";

const t = (date: string, completed = true) => ({ date, completed });

describe("computeProgress", () => {
  it("counts days in a row where everything was done, skipping days without tasks", () => {
    // Tue 29 Dec 2026. Done today and Sunday, nothing on Monday, a miss on Saturday.
    const p = computeProgress([t("2026-12-29"), t("2026-12-27"), t("2026-12-26", false), t("2026-12-25")], "2026-12-29");
    expect(p.currentStreak).toBe(2);
    expect(p.perfectToday).toBe(true);
  });

  it("breaks the streak when today has an unfinished task", () => {
    const p = computeProgress([t("2026-12-29"), t("2026-12-29", false), t("2026-12-28")], "2026-12-29");
    expect(p.currentStreak).toBe(0);
    expect(p.perfectToday).toBe(false);
    expect(p.longestStreak).toBe(1);
  });

  it("gives level 1 at 5 finished tasks and counts this week Monday to Sunday", () => {
    const tasks = [t("2026-12-28"), t("2026-12-29"), t("2026-12-30", false), t("2026-12-27"), t("2026-12-20"), t("2026-12-19")];
    const p = computeProgress(tasks, "2026-12-29");
    expect(p.totalCompleted).toBe(5);
    expect(p.level).toBe(1);
    expect(p.weekTotal).toBe(3);
    expect(p.weekCompleted).toBe(2);
  });

  it("keeps yesterday's streak in view while today is unfinished", () => {
    // Done Sunday and Monday, one of two left today (Tue 29 Dec 2026).
    const p = computeProgress([t("2026-12-27"), t("2026-12-28"), t("2026-12-29"), t("2026-12-29", false)], "2026-12-29");
    expect(p.currentStreak).toBe(0);
    expect(p.streakBeforeToday).toBe(2);
  });

  it("lists the week Monday to Sunday with what was planned and done each day", () => {
    const p = computeProgress([t("2026-12-28"), t("2026-12-29"), t("2026-12-29", false), t("2026-12-27")], "2026-12-29");
    expect(p.weekDays.map((d) => d.date)).toEqual([
      "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03",
    ]);
    expect(p.weekDays[0]).toEqual({ date: "2026-12-28", planned: 1, completed: 1, perfect: true });
    expect(p.weekDays[1]).toEqual({ date: "2026-12-29", planned: 2, completed: 1, perfect: false });
    expect(p.weekDays[2]).toEqual({ date: "2026-12-30", planned: 0, completed: 0, perfect: false });
  });
});
