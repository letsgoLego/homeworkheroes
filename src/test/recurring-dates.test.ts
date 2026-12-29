import { describe, expect, it } from "vitest";

import { recurringStudyDates } from "@/lib/recurring-dates";

describe("recurringStudyDates", () => {
  it("gives every chosen weekday from the start through the end week", () => {
    // 2026-12-29 is a Tuesday; Monday (1) and Thursday (4) for two weeks.
    const { dates, endDate } = recurringStudyDates("2026-12-29", [1, 4], 2);
    expect(endDate).toBe("2027-01-12");
    expect(dates).toEqual(["2026-12-31", "2027-01-04", "2027-01-07", "2027-01-11"]);
  });

  it("counts the start day and the end day when they match", () => {
    const { dates } = recurringStudyDates("2026-12-29", [2], 1);
    expect(dates).toEqual(["2026-12-29", "2027-01-05"]);
  });
});
