import { getISOWeek, getISOWeekYear, parseISO, differenceInCalendarDays, format } from 'date-fns';

/**
 * Årsåterblick ("Year in Review"): pure calculations.
 * Everything here is derived from rows the app already stores, nothing is estimated.
 */

export interface ReviewTask {
  task_date: string;
  completed: boolean;
  completed_at: string | null;
}

export interface ReviewHomework {
  id: string;
  child_id: string;
  subject: string;
  due_date: string;
  homework_type: string;
  completed: boolean;
  created_at: string;
  tasks: ReviewTask[];
}

export interface ReviewAdhoc extends ReviewTask {
  child_id: string;
}

export type StudentArchetype =
  | 'nystartaren'
  | 'strategen'
  | 'sprintern'
  | 'kvallsugglan'
  | 'fredagsfiraren'
  | 'kampen';

export type ParentArchetype = 'nystartaren' | 'hejaklacken' | 'logistikmastaren' | 'stottepelaren';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening';

export interface StudentReview {
  completedTasks: number;
  homeworkDone: number;
  testsDone: number;
  topSubject: { subject: string; count: number } | null;
  longestStreak: number;
  perfectDays: number;
  /** 0 = Monday … 6 = Sunday */
  bestWeekday: number | null;
  timeOfDay: TimeOfDay | null;
  lateButDone: number;
  archetype: StudentArchetype;
}

export interface ParentReview {
  homeworkPlanned: number;
  testsPlanned: number;
  plannedAhead: number;
  completedTasks: number;
  perChild: { childId: string; name: string; completed: number }[];
  toughestWeek: { week: number; count: number } | null;
  nudgesSent: number;
  archetype: ParentArchetype;
}

/** The review is shown from 15 December to 15 January. */
export function isYearReviewSeason(now: Date): boolean {
  const month = now.getMonth();
  const day = now.getDate();
  return (month === 11 && day >= 15) || (month === 0 && day <= 15);
}

/** In January the review still covers the year that just ended. */
export function getReviewYear(now: Date): number {
  return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
}

const inYear = (dateStr: string, year: number) => dateStr.startsWith(`${year}-`);

export function computeStudentReview(
  homework: ReviewHomework[],
  adhocTasks: ReviewAdhoc[],
  childId: string,
  year: number,
): StudentReview {
  const childHomework = homework.filter((hw) => hw.child_id === childId);
  const studyTasks = childHomework.flatMap((hw) =>
    hw.tasks.filter((t) => inYear(t.task_date, year)).map((t) => ({ ...t, subject: hw.subject })),
  );
  const adhoc = adhocTasks.filter((t) => t.child_id === childId && inYear(t.task_date, year));
  const allTasks: ReviewTask[] = [...studyTasks, ...adhoc];
  const done = allTasks.filter((t) => t.completed);

  const homeworkInYear = childHomework.filter((hw) => inYear(hw.due_date, year));
  const homeworkDone = homeworkInYear.filter((hw) => hw.completed).length;
  const testsDone = homeworkInYear.filter((hw) => hw.completed && hw.homework_type === 'forhor').length;

  // Subject with the most ticked-off study tasks
  const bySubject = new Map<string, number>();
  for (const t of studyTasks) {
    if (t.completed) bySubject.set(t.subject, (bySubject.get(t.subject) ?? 0) + 1);
  }
  let topSubject: StudentReview['topSubject'] = null;
  for (const [subject, count] of bySubject) {
    if (!topSubject || count > topSubject.count) topSubject = { subject, count };
  }

  // Perfect days and the longest run of them. Days without tasks don't break a run.
  const byDate = new Map<string, ReviewTask[]>();
  for (const t of allTasks) {
    const list = byDate.get(t.task_date);
    if (list) list.push(t);
    else byDate.set(t.task_date, [t]);
  }
  let perfectDays = 0;
  let longestStreak = 0;
  let run = 0;
  for (const date of [...byDate.keys()].sort()) {
    if (byDate.get(date)!.every((t) => t.completed)) {
      perfectDays++;
      run++;
      longestStreak = Math.max(longestStreak, run);
    } else {
      run = 0;
    }
  }

  // Weekday with the most ticked-off tasks
  const perWeekday = [0, 0, 0, 0, 0, 0, 0];
  for (const t of done) {
    const wd = (parseISO(t.task_date).getDay() + 6) % 7;
    perWeekday[wd] = (perWeekday[wd] ?? 0) + 1;
  }
  const maxWeekday = Math.max(...perWeekday);
  const bestWeekday = maxWeekday > 0 ? perWeekday.indexOf(maxWeekday) : null;

  // When during the day tasks get ticked off (needs a few timestamps to say anything)
  const stamped = done.filter((t) => t.completed_at);
  let morning = 0;
  let afternoon = 0;
  let evening = 0;
  let weekend = 0;
  let lateButDone = 0;
  for (const t of stamped) {
    const at = new Date(t.completed_at!);
    const hour = at.getHours();
    if (hour < 12) morning++;
    else if (hour < 18) afternoon++;
    else evening++;
    if (at.getDay() === 0 || at.getDay() === 6) weekend++;
    if (format(at, 'yyyy-MM-dd') > t.task_date) lateButDone++;
  }
  let timeOfDay: TimeOfDay | null = null;
  if (stamped.length >= 5) {
    const top = Math.max(morning, afternoon, evening);
    timeOfDay = top === afternoon ? 'afternoon' : top === evening ? 'evening' : 'morning';
  }

  const completedTasks = done.length;
  const onTimeRate = stamped.length > 0 ? 1 - lateButDone / stamped.length : 0;
  const share = (n: number) => (stamped.length > 0 ? n / stamped.length : 0);
  const wellPlannedTests = homeworkInYear.filter(
    (hw) => hw.homework_type === 'forhor' && hw.tasks.length >= 3 && hw.tasks.every((t) => t.completed),
  ).length;

  let archetype: StudentArchetype;
  if (completedTasks < 5) archetype = 'nystartaren';
  else if (wellPlannedTests >= 2 && onTimeRate >= 0.7) archetype = 'strategen';
  else if (share(afternoon) >= 0.6 && onTimeRate >= 0.7) archetype = 'sprintern';
  else if (share(evening) >= 0.5) archetype = 'kvallsugglan';
  else if (stamped.length >= 10 && share(weekend) <= 0.1) archetype = 'fredagsfiraren';
  else archetype = 'kampen';

  return {
    completedTasks,
    homeworkDone,
    testsDone,
    topSubject,
    longestStreak,
    perfectDays,
    bestWeekday,
    timeOfDay,
    lateButDone,
    archetype,
  };
}

export function computeParentReview(
  homework: ReviewHomework[],
  adhocTasks: ReviewAdhoc[],
  children: { id: string; name: string }[],
  nudgesSent: number,
  year: number,
): ParentReview {
  const homeworkInYear = homework.filter((hw) => inYear(hw.due_date, year));
  const homeworkPlanned = homeworkInYear.length;
  const testsPlanned = homeworkInYear.filter((hw) => hw.homework_type === 'forhor').length;

  // "In good time" = entered at least three days before it was due
  const plannedAhead = homeworkInYear.filter(
    (hw) => differenceInCalendarDays(parseISO(hw.due_date), new Date(hw.created_at)) >= 3,
  ).length;

  const perChild = children.map((child) => {
    const study = homework
      .filter((hw) => hw.child_id === child.id)
      .flatMap((hw) => hw.tasks)
      .filter((t) => t.completed && inYear(t.task_date, year)).length;
    const adhoc = adhocTasks.filter(
      (t) => t.child_id === child.id && t.completed && inYear(t.task_date, year),
    ).length;
    return { childId: child.id, name: child.name, completed: study + adhoc };
  });
  const completedTasks = perChild.reduce((sum, c) => sum + c.completed, 0);

  // The ISO week with the most homework and tests due
  const perWeek = new Map<string, { week: number; count: number }>();
  for (const hw of homeworkInYear) {
    const due = parseISO(hw.due_date);
    const key = `${getISOWeekYear(due)}-${getISOWeek(due)}`;
    const entry = perWeek.get(key) ?? { week: getISOWeek(due), count: 0 };
    entry.count++;
    perWeek.set(key, entry);
  }
  let toughestWeek: ParentReview['toughestWeek'] = null;
  for (const entry of perWeek.values()) {
    if (!toughestWeek || entry.count > toughestWeek.count) toughestWeek = entry;
  }

  let archetype: ParentArchetype;
  if (homeworkPlanned < 3) archetype = 'nystartaren';
  else if (nudgesSent >= 5) archetype = 'hejaklacken';
  else if (plannedAhead / homeworkPlanned >= 0.6) archetype = 'logistikmastaren';
  else archetype = 'stottepelaren';

  return {
    homeworkPlanned,
    testsPlanned,
    plannedAhead,
    completedTasks,
    perChild,
    toughestWeek,
    nudgesSent,
    archetype,
  };
}
