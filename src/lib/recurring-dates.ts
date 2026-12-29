// Study days for a recurring homework (a reading log): every chosen weekday
// from the start day through the same weekday `weeks` weeks later, as on the web.
import { addDays } from "./coach-day-load";

export function recurringStudyDates(start: string, weekdays: number[], weeks: number): { dates: string[]; endDate: string } {
  const endDate = addDays(start, weeks * 7);
  const dates: string[] = [];
  for (let d = start; d <= endDate; d = addDays(d, 1)) {
    if (weekdays.includes(new Date(`${d}T00:00:00Z`).getUTCDay())) dates.push(d);
  }
  return { dates, endDate };
}
