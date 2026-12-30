import { expect, test } from "bun:test";

import { hasLists } from "./api-shape";

test("a web page answered instead of data is rejected", () => {
  expect(hasLists("<!doctype html><html></html>", ["children"])).toBe(false);
  expect(hasLists(null, ["children"])).toBe(false);
});

test("an answer missing one of its lists is rejected", () => {
  expect(hasLists({ tasks: [] }, ["tasks", "overdueTasks"])).toBe(false);
});

test("a real answer is accepted", () => {
  expect(hasLists({ children: [], familyName: "Testfamiljen" }, ["children"])).toBe(true);
});

import { isWebPage } from "./api-shape";

test("a web page is told apart from data and from an empty answer", () => {
  expect(isWebPage("\n<!doctype html><html></html>")).toBe(true);
  expect(isWebPage({ children: [] })).toBe(false);
  expect(isWebPage(null)).toBe(false);
});
