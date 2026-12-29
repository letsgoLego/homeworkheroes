import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { IsoDay } from "@/lib/api-schemas/mobile";
import { addDays } from "@/lib/coach-day-load";
import { computeInsights, type InsightTask } from "@/lib/insights";

const stockholm = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});
function localStamp(iso: string | null): string | null {
  if (!iso) return null;
  const p = Object.fromEntries(stockholm.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p["year"]}-${p["month"]}-${p["day"]}T${p["hour"]}:${p["minute"]}:${p["second"]}`;
}

const SubjectCount = z.object({ subject: z.string(), count: z.number() });

export const Route = createFileRoute("/api/public/insights")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getInsights",
        input: z.object({
          today: IsoDay,
          days: z.union([z.literal(30), z.literal(60), z.literal(90)]).default(60),
          childId: z.uuid().optional(),
          /** 0 = this week, 1 = next week, -1 = last week. */
          weekOffset: z.int().min(-12).max(12).default(0),
        }),
        output: z.object({
          totalPlanned: z.number(),
          totalDone: z.number(),
          overallRate: z.number(),
          /** Index 0 = Sunday … 6 = Saturday. */
          byWeekday: z.array(z.object({ wd: z.number(), planned: z.number(), done: z.number() })),
          bestWeekday: z.object({ wd: z.number(), rate: z.number() }).nullable(),
          worstWeekday: z.object({ wd: z.number(), rate: z.number() }).nullable(),
          bestHour: z.object({ hour: z.number(), count: z.number() }).nullable(),
          subjects: z.array(z.object({ subject: z.string(), planned: z.number(), done: z.number(), snoozed: z.number() })),
          topSnoozed: z.array(SubjectCount),
          topOverdue: z.array(SubjectCount),
          weekStart: z.string(),
          weekEnd: z.string(),
          week: z.array(
            z.object({
              id: z.uuid(),
              title: z.string(),
              subject: z.string(),
              homeworkType: z.string(),
              dueDate: z.string(),
              total: z.number(),
              done: z.number(),
              status: z.enum(["done", "ontrack", "behind", "open"]),
            }),
          ),
        }),
        handler: async ({ input, supabase, userId }) => {
          const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("blocked", false);
          if (!(roles ?? []).some((r) => r.role === "parent")) throw apiError(403, "Insikterna är för föräldrar.");

          const { fetchAllRows } = await import("@/lib/api-paging.server");
          const { data: children, error } = await supabase.from("children").select("id");
          if (error) throw error;
          const ids = (children ?? []).map((c) => c.id).filter((id) => !input.childId || id === input.childId);
          const since = addDays(input.today, -input.days);
          const weekday = (new Date(`${input.today}T00:00:00Z`).getUTCDay() + 6) % 7;
          const weekStart = addDays(input.today, -weekday + input.weekOffset * 7);
          const weekEnd = addDays(weekStart, 6);
          const empty = computeInsights([], [], input.today, weekStart, weekEnd);
          if (ids.length === 0) return { ...empty, weekStart, weekEnd };

          const [study, adhoc, homework] = await Promise.all([
            fetchAllRows<{
              task_date: string;
              completed: boolean;
              completed_at: string | null;
              snoozed_until: string | null;
              homework_id: string;
              homework: { subject: string; child_id: string; planning_status: string };
            }>((from, to) =>
              supabase
                .from("study_tasks")
                .select("task_date, completed, completed_at, snoozed_until, homework_id, homework!inner(subject, child_id, planning_status)")
                .gte("task_date", since)
                .in("homework.child_id", ids)
                .order("id")
                .range(from, to),
            ),
            fetchAllRows<{ task_date: string; completed: boolean; completed_at: string | null }>((from, to) =>
              supabase
                .from("adhoc_tasks")
                .select("task_date, completed, completed_at")
                .gte("task_date", since)
                .in("child_id", ids)
                .order("id")
                .range(from, to),
            ),
            fetchAllRows<{ id: string; title: string; subject: string; completed: boolean; due_date: string; homework_type: string }>(
              (from, to) =>
                supabase
                  .from("homework")
                  .select("id, title, subject, completed, due_date, homework_type")
                  .gte("due_date", since)
                  .neq("planning_status", "pending")
                  .in("child_id", ids)
                  .order("id")
                  .range(from, to),
            ),
          ]);

          const tasks: InsightTask[] = [
            ...study
              .filter((s) => s.homework.planning_status !== "pending")
              .map((s) => ({
                homeworkId: s.homework_id,
                date: s.task_date,
                completed: s.completed,
                completedAt: localStamp(s.completed_at),
                snoozed: Boolean(s.snoozed_until),
                subject: s.homework.subject,
              })),
            ...adhoc.map((a) => ({
              homeworkId: null,
              date: a.task_date,
              completed: a.completed,
              completedAt: localStamp(a.completed_at),
              snoozed: false,
              subject: "other",
            })),
          ];
          const result = computeInsights(
            tasks,
            homework.map((h) => ({
              id: h.id,
              title: h.title,
              subject: h.subject,
              homeworkType: h.homework_type,
              completed: h.completed,
              dueDate: h.due_date,
            })),
            input.today,
            weekStart,
            weekEnd,
          );
          return { ...result, weekStart, weekEnd };
        },
      }),
    ),
  },
});
