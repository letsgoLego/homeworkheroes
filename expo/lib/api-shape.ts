// A server that does not have the app's operations yet (an older published site) answers them with
// its web page and status 200, which reaches screens as a string. Screens must never get that as data.

/** True when `value` is an object whose named fields are all lists. */
export function hasLists(value: unknown, fields: readonly string[]): boolean {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return fields.every((field) => Array.isArray(record[field]));
}

/** True when an answer is a web page instead of data. */
export function isWebPage(value: unknown): boolean {
  return typeof value === "string" && value.trimStart().startsWith("<");
}
