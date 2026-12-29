import type { GetProgressOutput } from "./api.gen";
import { toIso } from "./weekdays";

type ProgressItem = GetProgressOutput["children"][number];

interface SampleTask {
  childId: string;
  completed: boolean;
}

// What each example child had done before today, so the example week is not empty.
const past = [
  { streak: 4, level: 3, title: "🧠 Smart", xp: 7, xpToNext: 20, total: 37, longest: 6 },
  { streak: 2, level: 1, title: "📚 Läsare", xp: 4, xpToNext: 10, total: 9, longest: 3 },
];

/** Points, streak and week for the example family: a made-up past plus what is ticked off today. */
export function sampleProgress(
  children: { id: string; name: string; color: string }[],
  todays: SampleTask[],
  now = new Date(),
): ProgressItem[] {
  const today = toIso(now);
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7), 12);
  return children.map((child, index) => {
    const base = past[index % past.length] ?? past[0]!;
    const mine = todays.filter((t) => t.childId === child.id);
    const completed = mine.filter((t) => t.completed).length;
    const perfectToday = mine.length > 0 && completed === mine.length;
    let weekCompleted = 0;
    let weekTotal = 0;
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const date = toIso(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i, 12));
      // Past days were finished, with one free day for the second child; days ahead have nothing yet.
      const day =
        date === today
          ? { planned: mine.length, completed, perfect: perfectToday }
          : date < today && !(index === 1 && i === 1)
            ? { planned: 2, completed: 2, perfect: true }
            : { planned: 0, completed: 0, perfect: false };
      weekCompleted += day.completed;
      weekTotal += day.planned;
      return { date, ...day };
    });
    return {
      childId: child.id,
      name: child.name,
      color: child.color,
      totalCompleted: base.total + completed,
      level: base.level,
      title: base.title,
      xp: base.xp + completed,
      xpToNext: base.xpToNext,
      currentStreak: mine.length === 0 ? base.streak : perfectToday ? base.streak + 1 : 0,
      streakBeforeToday: base.streak,
      longestStreak: Math.max(base.longest, base.streak + (perfectToday ? 1 : 0)),
      weekCompleted,
      weekTotal,
      perfectToday,
      weekDays,
      message: perfectToday ? "Allt klart idag, snyggt jobbat! 💪" : "Bra start, du har det här! ✨",
    };
  });
}
