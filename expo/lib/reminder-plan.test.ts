import { describe, expect, it } from "bun:test";

import { planReminders } from "./reminder-plan";

const morning = new Date(2026, 11, 29, 8, 0);
const todayIds = (list: ReturnType<typeof planReminders>) => list.filter((r) => r.id.startsWith("today-")).map((r) => r.id);

describe("planReminders", () => {
  it("plans nothing for today when everything is done and packed", () => {
    expect(todayIds(planReminders({ now: morning, left: [], unpacked: [], inbox: [], packLabel: "i morgon" }))).toEqual([]);
  });

  it("reminds at 15:30 and 18:30 about the sessions that are left, by name", () => {
    const list = planReminders({ now: morning, left: ["Matteprov", "Glosor"], unpacked: [], inbox: [], packLabel: "i morgon" });
    expect(todayIds(list)).toEqual(["today-study", "today-evening"]);
    const study = list.find((r) => r.id === "today-study");
    expect(study?.title).toBe("2 pluggpass kvar");
    expect(study?.body).toContain("Matteprov och Glosor");
    expect((study?.at as Date).getHours()).toBe(15);
  });

  it("skips a reminder whose time has already passed today", () => {
    const evening = new Date(2026, 11, 29, 17, 0);
    const list = planReminders({ now: evening, left: ["Matteprov"], unpacked: ["Gympakläder"], inbox: ["NO-prov"], packLabel: "i morgon" });
    expect(todayIds(list)).toEqual(["today-evening"]);
  });

  it("keeps the general daily reminders from tomorrow on", () => {
    const list = planReminders({ now: morning, left: [], unpacked: [], inbox: [], packLabel: "idag" });
    expect(list.filter((r) => r.id.startsWith("daily-")).map((r) => r.id)).toEqual(["daily-pack", "daily-study", "daily-evening"]);
  });
});
