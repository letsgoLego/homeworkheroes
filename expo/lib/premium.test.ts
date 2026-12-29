import { describe, expect, test } from "bun:test";

import { atFreeLimit } from "./premium";

const hw = (childId: string, completed = false) => ({ childId, completed });

describe("free plan: 3 active homework per child", () => {
  test("two active homework leave room for one more", () => {
    expect(atFreeLimit({ isPremium: false, childId: "a", homeworks: [hw("a"), hw("a")], inbox: [] })).toBe(false);
  });
  test("three active homework reach the limit", () => {
    expect(atFreeLimit({ isPremium: false, childId: "a", homeworks: [hw("a"), hw("a"), hw("a")], inbox: [] })).toBe(true);
  });
  test("finished homework and other children's homework do not count", () => {
    expect(
      atFreeLimit({ isPremium: false, childId: "a", homeworks: [hw("a"), hw("a"), hw("a", true), hw("b")], inbox: [] }),
    ).toBe(false);
  });
  test("homework waiting in the inbox counts", () => {
    expect(atFreeLimit({ isPremium: false, childId: "a", homeworks: [hw("a"), hw("a")], inbox: [{ childId: "a" }] })).toBe(true);
  });
  test("Premium has no limit", () => {
    expect(atFreeLimit({ isPremium: true, childId: "a", homeworks: [hw("a"), hw("a"), hw("a"), hw("a")], inbox: [] })).toBe(false);
  });
});
