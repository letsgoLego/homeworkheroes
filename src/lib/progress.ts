// "Min progress" for one child, from every task they have had: the same
// numbers the web's progress tab shows. Shared by the mobile API.
import { addDays } from "./coach-day-load";
import { getLevel } from "./level";

export interface ProgressTask {
  date: string; // YYYY-MM-DD the task is scheduled on
  completed: boolean;
}

export interface Progress {
  totalCompleted: number;
  level: number;
  title: string;
  xp: number;
  xpToNext: number;
  /** Days in a row, back from today, where every task was done. Days without tasks do not break it. */
  currentStreak: number;
  longestStreak: number;
  weekCompleted: number;
  weekTotal: number;
  /** True when today has tasks and all are done. */
  perfectToday: boolean;
  message: string;
}

function message(rate: number, streak: number): string {
  if (streak >= 7) return "En hel vecka i rad – du är ostoppbar! 🔥";
  if (streak >= 3) return "Tre dagar i rad, snyggt jobbat! 💪";
  if (rate >= 100) return "Perfekt vecka! Du krossar det! 🎉";
  if (rate >= 80) return "Nästan allt klart, starkt! 💫";
  if (rate >= 50) return "Halvvägs där, fortsätt så! 🚀";
  if (rate > 0) return "Bra start, du har det här! ✨";
  return "Ny vecka, nya möjligheter! 🌟";
}

export function computeProgress(tasks: ProgressTask[], today: string): Progress {
  const byDate = new Map<string, ProgressTask[]>();
  for (const t of tasks) {
    const list = byDate.get(t.date);
    if (list) list.push(t);
    else byDate.set(t.date, [t]);
  }
  const perfect = (date: string) => {
    const day = byDate.get(date);
    return day ? day.every((t) => t.completed) : null; // null: no tasks that day
  };

  let currentStreak = 0;
  for (let i = 0; i < 90; i++) {
    const p = perfect(addDays(today, -i));
    if (p === null) continue;
    if (p) currentStreak++;
    else break;
  }
  let longestStreak = 0;
  let run = 0;
  for (let i = 89; i >= 0; i--) {
    const p = perfect(addDays(today, -i));
    if (p === null) continue;
    run = p ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  }

  // The week runs Monday to Sunday.
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const weekStart = addDays(today, -weekday);
  const weekEnd = addDays(weekStart, 6);
  const week = tasks.filter((t) => t.date >= weekStart && t.date <= weekEnd);
  const weekCompleted = week.filter((t) => t.completed).length;
  const rate = week.length > 0 ? Math.round((weekCompleted / week.length) * 100) : 0;

  const totalCompleted = tasks.filter((t) => t.completed).length;
  const lvl = getLevel(totalCompleted);
  return {
    totalCompleted,
    level: lvl.level,
    title: lvl.title,
    xp: lvl.xp,
    xpToNext: lvl.xpToNext,
    currentStreak,
    longestStreak,
    weekCompleted,
    weekTotal: week.length,
    perfectToday: perfect(today) === true,
    message: message(rate, currentStreak),
  };
}
