import { describe, expect, it } from "bun:test";

import { packDay, ticksFor } from "./pack-day";

describe("packDay", () => {
  it("shows today's bag before 12:00", () => {
    expect(packDay(new Date(2026, 9, 20, 11, 59))).toEqual({ date: "2026-10-20", label: "idag" });
  });
  it("shows tomorrow's bag from 12:00", () => {
    expect(packDay(new Date(2026, 9, 20, 12, 0))).toEqual({ date: "2026-10-21", label: "i morgon" });
  });
});

describe("ticksFor", () => {
  it("keeps ticks for the same packing day", () => {
    expect(ticksFor({ date: "2026-10-21", ids: ["rec-1"] }, "2026-10-21")).toEqual(["rec-1"]);
  });
  it("starts a recurring item unticked on a later day", () => {
    expect(ticksFor({ date: "2026-10-21", ids: ["rec-1"] }, "2026-10-28")).toEqual([]);
  });
});
