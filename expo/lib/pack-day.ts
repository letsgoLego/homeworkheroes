// Which school day the packing list is for: from 12:00 the bag is packed for
// tomorrow, before that for today (same rule as the web app's Packa).

function iso(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function packDay(now: Date): { date: string; label: "idag" | "i morgon" } {
  if (now.getHours() < 12) return { date: iso(now), label: "idag" };
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  return { date: iso(tomorrow), label: "i morgon" };
}

/** Ticks belong to one packing day: a list for another day starts unticked. */
export function ticksFor(stored: { date?: string; ids?: string[] } | null, date: string): string[] {
  return stored?.date === date && Array.isArray(stored.ids) ? stored.ids : [];
}
