import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { HomeworkSchema, StudyTaskSchema } from "@/lib/api-schemas/mobile";

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const Route = createFileRoute("/api/public/week")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getWeek",
        input: z.object({ startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
        output: z.object({
          startDate: z.string(),
          endDate: z.string(),
          tasks: z.array(StudyTaskSchema),
          homeworks: z.array(HomeworkSchema),
        }),
        handler: async ({ input, supabase }) => {
          const startDate = input.startDate;
          const endDate = addDays(startDate, 6);

          const { data: childrenData, error: cErr } = await supabase
            .from("children")
            .select("id, name, color");
          if (cErr) throw cErr;
          const childMap = new Map((childrenData ?? []).map((c) => [c.id, c]));
          const childIds = Array.from(childMap.keys());
          if (childIds.length === 0) {
            return { startDate, endDate, tasks: [], homeworks: [] };
          }

          const { data: hwData, error: hwErr } = await supabase
            .from("homework")
            .select("id, child_id, title, subject, homework_type, description, due_date, completed, bring_to_school")
            .in("child_id", childIds)
            // Homework still waiting in the child's inbox is not planned work yet.
            .neq("planning_status", "pending")
            .order("due_date", { ascending: true });
          if (hwErr) throw hwErr;
          const hwMap = new Map((hwData ?? []).map((h) => [h.id, h]));
          const hwIds = Array.from(hwMap.keys());

          const { data: taskRows } =
            hwIds.length > 0
              ? await supabase
                  .from("study_tasks")
                  .select("id, homework_id, title, task_date, snoozed_until, completed")
                  .in("homework_id", hwIds)
              : { data: [] };

          const tasks: z.input<typeof StudyTaskSchema>[] = [];
          for (const t of taskRows ?? []) {
            const effective = t.snoozed_until ?? t.task_date;
            if (effective < startDate || effective > endDate) continue;
            const hw = hwMap.get(t.homework_id);
            if (!hw) continue;
            const child = childMap.get(hw.child_id);
            if (!child) continue;
            tasks.push({
              id: t.id,
              homeworkId: hw.id,
              homeworkTitle: hw.title,
              subject: hw.subject,
              homeworkType: hw.homework_type,
              dueDate: hw.due_date,
              childId: child.id,
              childName: child.name,
              childColor: child.color,
              title: t.title,
              taskDate: t.task_date,
              snoozedUntil: t.snoozed_until,
              completed: t.completed,
            });
          }

          const homeworks = (hwData ?? [])
            .filter((h) => h.due_date >= startDate && h.due_date <= endDate)
            .map((h) => ({
              id: h.id,
              childId: h.child_id,
              title: h.title,
              subject: h.subject,
              homeworkType: h.homework_type,
              description: h.description,
              dueDate: h.due_date,
              completed: h.completed,
              bringToSchool: h.bring_to_school ?? [],
            }));

          return { startDate, endDate, tasks, homeworks };
        },
      }),
    ),
  },
});