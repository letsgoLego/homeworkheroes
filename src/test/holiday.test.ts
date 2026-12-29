import { describe, expect, it } from "vitest";

import { computeHoliday } from "@/lib/holiday";

describe("computeHoliday", () => {
  const goals = [
    { id: "read", type: "minutes_per_day", dailyTarget: 20 },
    { id: "bed", type: "checkbox_per_day", dailyTarget: null },
  ];

  it("gives 10 XP per logged entry, 15 more for a reached daily target and 50 for a perfect day", () => {
    const entries = [
      { goalId: "read", date: "2026-12-29", value: 20 }, // 10 + 15
      { goalId: "bed", date: "2026-12-29", value: 1 }, // 10 (a tick gives no bonus)
      { goalId: "read", date: "2026-12-28", value: 5 }, // 10, target missed
    ];
    const h = computeHoliday(goals, entries, "2026-12-29");
    expect(h.perfectDays).toEqual(["2026-12-29"]);
    expect(h.xp).toBe(10 + 15 + 10 + 10 + 50);
    expect(h.level).toBe(1);
    expect(h.perfectToday).toBe(true);
  });

  it("counts a goal's streak back from today until the first missed day", () => {
    const entries = [
      { goalId: "read", date: "2026-12-29", value: 25 },
      { goalId: "read", date: "2026-12-28", value: 20 },
      { goalId: "read", date: "2026-12-27", value: 10 },
    ];
    const h = computeHoliday(goals, entries, "2026-12-29");
    expect(h.perGoal[0]?.streak).toBe(2);
    expect(h.perGoal[0]?.total).toBe(55);
    expect(h.perGoal[1]?.streak).toBe(0);
  });
});
