import { describe, expect, it } from "bun:test";

import { buildWeekDays } from "./week-view";

const dates = ["2026-12-29", "2026-12-30", "2026-12-31"];
const homeworks = [
  { id: "h1", childId: "a", homeworkType: "inlamning", dueDate: "2026-12-30" },
  { id: "h2", childId: "a", homeworkType: "forhor", dueDate: "2026-12-31" },
  { id: "h3", childId: "b", homeworkType: "forhor", dueDate: "2026-12-30" },
];
const tasks = [
  { id: "t1", childId: "a", taskDate: "2026-12-29", snoozedUntil: null },
  { id: "t2", childId: "b", taskDate: "2026-12-29", snoozedUntil: "2026-12-30" },
];
const keys = (days: ReturnType<typeof buildWeekDays>) => days.map((d) => [d.date, d.data.map((r) => r.key)]);

describe("buildWeekDays", () => {
  it("lists each day's deadlines first, then its study sessions, on the day a session was postponed to", () => {
    expect(keys(buildWeekDays({ dates, homeworks, tasks, childId: null, filter: "all" }))).toEqual([
      ["2026-12-29", ["t-t1"]],
      ["2026-12-30", ["d-h1", "d-h3", "t-t2"]],
      ["2026-12-31", ["d-h2"]],
    ]);
  });

  it("shows only deadlines of the chosen type, without study sessions or empty days", () => {
    expect(keys(buildWeekDays({ dates, homeworks, tasks, childId: null, filter: "forhor" }))).toEqual([
      ["2026-12-30", ["d-h3"]],
      ["2026-12-31", ["d-h2"]],
    ]);
    expect(keys(buildWeekDays({ dates, homeworks, tasks, childId: null, filter: "inlamning" }))).toEqual([
      ["2026-12-30", ["d-h1"]],
    ]);
  });

  it("keeps only the chosen child's rows", () => {
    expect(keys(buildWeekDays({ dates, homeworks, tasks, childId: "b", filter: "all" }))).toEqual([
      ["2026-12-30", ["d-h3", "t-t2"]],
    ]);
  });
});
