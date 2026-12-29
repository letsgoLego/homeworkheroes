// Parent insights: how the planned work went over a period, and how the coming week looks.
// The same rules as the web's Insikter page. Shared by the mobile API.

export interface InsightTask {
  homeworkId: string | null; // null for an extra task
  date: string; // planned day, YYYY-MM-DD
  completed: boolean;
  /** Local wall-clock time it was ticked off, "YYYY-MM-DDTHH:mm:ss", or null. */
  completedAt: string | null;
  snoozed: boolean;
  subject: string;
}

export interface InsightHomework {
  id: string;
  title: string;
  subject: string;
  homeworkType: string;
  completed: boolean;
  dueDate: string;
}

export type Readiness = "done" | "ontrack" | "behind" | "open";

/** Is the homework keeping pace? Compares sessions done with sessions that should be done by today. */
export function readiness(hw: { completed: boolean }, tasks: { date: string; completed: boolean }[], today: string): Readiness {
  if (hw.completed) return "done";
  if (tasks.length === 0) return "open";
  const expected = tasks.filter((t) => t.date <= today).length / tasks.length;
  const actual = tasks.filter((t) => t.completed).length / tasks.length;
  return actual + 0.01 >= expected ? "ontrack" : "behind";
}

export function computeInsights(tasks: InsightTask[], homework: InsightHomework[], today: string, weekStart: string, weekEnd: string) {
  const byWeekday = Array.from({ length: 7 }, (_, wd) => ({ wd, planned: 0, done: 0 }));
  const byHour: number[] = Array(24).fill(0);
  for (const t of tasks) {
    const slot = byWeekday[new Date(`${t.date}T00:00:00Z`).getUTCDay()];
    if (slot) {
      slot.planned += 1;
      if (t.completed) slot.done += 1;
    }
    if (t.completed && t.completedAt) {
      const hour = Number(t.completedAt.slice(11, 13));
      if (hour >= 0 && hour < 24) byHour[hour] = (byHour[hour] ?? 0) + 1;
    }
  }

  // Best and worst weekday need at least two planned tasks to say anything.
  let best: { wd: number; rate: number } | null = null;
  let worst: { wd: number; rate: number } | null = null;
  for (const d of byWeekday) {
    if (d.planned < 2) continue;
    const rate = Math.round((d.done / d.planned) * 100);
    if (!best || rate > best.rate) best = { wd: d.wd, rate };
    if (!worst || rate < worst.rate) worst = { wd: d.wd, rate };
  }
  let bestHour: { hour: number; count: number } | null = null;
  byHour.forEach((count, hour) => {
    if (count > 0 && (!bestHour || count > bestHour.count)) bestHour = { hour, count };
  });

  const subjectMap = new Map<string, { planned: number; done: number; snoozed: number }>();
  for (const t of tasks) {
    if (!t.homeworkId) continue;
    const s = subjectMap.get(t.subject) ?? { planned: 0, done: 0, snoozed: 0 };
    s.planned += 1;
    if (t.completed) s.done += 1;
    if (t.snoozed) s.snoozed += 1;
    subjectMap.set(t.subject, s);
  }
  const subjects = [...subjectMap.entries()].map(([subject, v]) => ({ subject, ...v })).sort((a, b) => b.planned - a.planned);

  const overdueMap = new Map<string, number>();
  for (const h of homework) {
    if (!h.completed && h.dueDate < today) overdueMap.set(h.subject, (overdueMap.get(h.subject) ?? 0) + 1);
  }

  const totalPlanned = tasks.length;
  const totalDone = tasks.filter((t) => t.completed).length;

  const week = homework
    .filter((h) => h.dueDate >= weekStart && h.dueDate <= weekEnd)
    .map((h) => {
      const own = tasks.filter((t) => t.homeworkId === h.id);
      const done = own.filter((t) => t.completed).length;
      return {
        id: h.id,
        title: h.title,
        subject: h.subject,
        homeworkType: h.homeworkType,
        dueDate: h.dueDate,
        total: own.length,
        done,
        status: readiness(h, own, today),
      };
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return {
    totalPlanned,
    totalDone,
    overallRate: totalPlanned ? Math.round((totalDone / totalPlanned) * 100) : 0,
    byWeekday,
    bestWeekday: best,
    worstWeekday: worst,
    bestHour: bestHour as { hour: number; count: number } | null,
    subjects,
    topSnoozed: subjects.filter((s) => s.snoozed > 0).sort((a, b) => b.snoozed - a.snoozed).slice(0, 3).map((s) => ({ subject: s.subject, count: s.snoozed })),
    topOverdue: [...overdueMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([subject, count]) => ({ subject, count })),
    week,
  };
}
