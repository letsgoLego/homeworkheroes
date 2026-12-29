// What already lies on each of a child's coming days, in the short form the
// Pluggcoach reads ("2 uppgifter + ⚽ Fotboll 17:00"). Shared by the mobile API.

export interface DayLoadTask {
  date: string; // YYYY-MM-DD the session counts toward
}

export interface DayLoadActivity {
  title: string;
  emoji: string | null;
  startTime: string | null;
  /** 0 = Sunday … 6 = Saturday, as stored. */
  weekdays: number[];
  specificDate: string | null;
  endDate: string | null;
  excludedDates: string[];
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function activityOnDate(a: DayLoadActivity, date: string): boolean {
  if (a.excludedDates.includes(date)) return false;
  if (a.specificDate) return a.specificDate === date;
  if (a.endDate && date > a.endDate) return false;
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return a.weekdays.includes(weekday);
}

export function buildDayLoad(
  today: string,
  days: number,
  tasks: DayLoadTask[],
  activities: DayLoadActivity[],
): { date: string; summary: string }[] {
  const out: { date: string; summary: string }[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const parts: string[] = [];
    const count = tasks.filter((t) => t.date === date).length;
    if (count > 0) parts.push(count === 1 ? "1 uppgift" : `${count} uppgifter`);
    for (const a of activities) {
      if (!activityOnDate(a, date)) continue;
      const time = a.startTime ? ` ${a.startTime.slice(0, 5)}` : "";
      parts.push(`${a.emoji ? `${a.emoji} ` : ""}${a.title}${time}`);
    }
    if (parts.length > 0) out.push({ date, summary: parts.join(" + ") });
  }
  return out;
}
