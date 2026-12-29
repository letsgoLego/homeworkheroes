// Lov-läge numbers for one child: goal hits, streaks, perfect days and Lov-XP.
// The same rules as the web's holiday view. Shared by the mobile API.
import { addDays } from "./coach-day-load";

export type HolidayGoalType = "count_per_day" | "minutes_per_day" | "checkbox_per_day" | "total_for_holiday";

export interface HolidayGoalLike {
  id: string;
  type: string;
  dailyTarget: number | null;
}
export interface HolidayEntryLike {
  goalId: string;
  date: string;
  value: number;
}

const HOLIDAY_THRESHOLDS = [0, 50, 150, 300, 500, 800, 1200, 1700, 2300, 3000, 4000];
const HOLIDAY_TITLES = [
  "🌱 Lovstartare", "🏖️ Strandvandrare", "☀️ Solpiraten", "🍦 Glassmästaren",
  "🏊 Vågsurfaren", "🚀 Lov-raket", "🏝️ Ö-äventyraren", "🎢 Tivolikungen",
  "👑 Lov-mästare", "🏆 Lov-legend", "🌟 Lov-superstjärna",
];

/** A day counts for a goal when a tick or total goal has anything logged, or a daily goal reaches its target. */
export function goalHit(goal: HolidayGoalLike, value: number): boolean {
  if (goal.type === "checkbox_per_day" || goal.type === "total_for_holiday") return value > 0;
  return value >= (goal.dailyTarget ?? 1);
}

export function computeHoliday(goals: HolidayGoalLike[], entries: HolidayEntryLike[], today: string) {
  const value = (goalId: string, date: string) => entries.find((e) => e.goalId === goalId && e.date === date)?.value ?? 0;

  const perfectDays =
    goals.length === 0
      ? []
      : [...new Set(entries.map((e) => e.date))].filter((date) => goals.every((g) => goalHit(g, value(g.id, date)))).sort();

  let xp = 0;
  for (const e of entries) {
    if (e.value <= 0) continue;
    const goal = goals.find((g) => g.id === e.goalId);
    if (!goal) continue;
    xp += 10;
    if (goal.type !== "checkbox_per_day" && goalHit(goal, e.value)) xp += 15;
  }
  xp += perfectDays.length * 50;
  let level = 0;
  for (let i = HOLIDAY_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= (HOLIDAY_THRESHOLDS[i] ?? 0)) {
      level = i;
      break;
    }
  }
  const curr = HOLIDAY_THRESHOLDS[level] ?? 0;
  const next = HOLIDAY_THRESHOLDS[level + 1] ?? curr + 1000;

  const perGoal = goals.map((g) => {
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      if (goalHit(g, value(g.id, addDays(today, -i)))) streak++;
      else break;
    }
    return {
      goalId: g.id,
      today: value(g.id, today),
      streak,
      total: entries.filter((e) => e.goalId === g.id).reduce((sum, e) => sum + e.value, 0),
      last7: Array.from({ length: 7 }, (_, i) => {
        const date = addDays(today, i - 6);
        return { date, value: value(g.id, date), hit: goalHit(g, value(g.id, date)) };
      }),
    };
  });

  return {
    xp,
    level,
    title: HOLIDAY_TITLES[Math.min(level, HOLIDAY_TITLES.length - 1)] ?? "",
    xpInLevel: xp - curr,
    xpToNext: next - curr,
    perfectDays,
    perfectToday: perfectDays.includes(today),
    perGoal,
  };
}
