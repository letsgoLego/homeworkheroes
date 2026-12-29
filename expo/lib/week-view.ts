// What the week overview shows, day by day. Same rule as the web week view:
// a day lists its deadlines first and then the study sessions planned for it,
// and filtering on a type shows only the deadlines of that type.

export type WeekFilter = "all" | "inlamning" | "forhor";

export const WEEK_FILTERS: { key: WeekFilter; label: string; icon: "flag" | "graduationcap" | null }[] = [
  { key: "all", label: "Alla", icon: null },
  { key: "inlamning", label: "Inlämningar", icon: "flag" },
  { key: "forhor", label: "Förhör & prov", icon: "graduationcap" },
];

interface WeekHomework {
  id: string;
  childId: string;
  homeworkType: string;
  dueDate: string;
}

interface WeekTask {
  id: string;
  childId: string;
  taskDate: string;
  snoozedUntil: string | null;
}

export type WeekRow<H, T> = { kind: "deadline"; key: string; homework: H } | { kind: "task"; key: string; task: T };

export interface WeekDay<H, T> {
  date: string;
  data: WeekRow<H, T>[];
}

export function buildWeekDays<H extends WeekHomework, T extends WeekTask>(input: {
  dates: string[];
  homeworks: H[];
  tasks: T[];
  childId: string | null;
  filter: WeekFilter;
}): WeekDay<H, T>[] {
  const { dates, childId, filter } = input;
  const homeworks = childId ? input.homeworks.filter((h) => h.childId === childId) : input.homeworks;
  const tasks = filter !== "all" ? [] : childId ? input.tasks.filter((t) => t.childId === childId) : input.tasks;

  return dates
    .map((date) => {
      const deadlines = homeworks.filter(
        (h) => h.dueDate === date && (filter === "all" || h.homeworkType === filter),
      );
      const sessions = tasks.filter((t) => (t.snoozedUntil ?? t.taskDate) === date);
      return {
        date,
        data: [
          ...deadlines.map((homework): WeekRow<H, T> => ({ kind: "deadline", key: `d-${homework.id}`, homework })),
          ...sessions.map((task): WeekRow<H, T> => ({ kind: "task", key: `t-${task.id}`, task })),
        ],
      };
    })
    .filter((day) => day.data.length > 0);
}
