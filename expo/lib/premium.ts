/** How many unfinished homework a child can have on the free plan. The server enforces it; this only decides when to show the nudge. */
export const FREE_HOMEWORK_LIMIT = 3;

/** True when a child on the free plan has no room for another homework. Homework waiting in the inbox counts too. */
export function atFreeLimit(input: {
  isPremium: boolean;
  childId: string;
  homeworks: { childId: string; completed: boolean }[];
  inbox: { childId: string }[];
}): boolean {
  if (input.isPremium) return false;
  const active =
    input.homeworks.filter((h) => h.childId === input.childId && !h.completed).length +
    input.inbox.filter((h) => h.childId === input.childId).length;
  return active >= FREE_HOMEWORK_LIMIT;
}
