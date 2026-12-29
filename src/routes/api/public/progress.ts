import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { IsoDay } from "@/lib/api-schemas/mobile";
import { computeProgress, type ProgressTask } from "@/lib/progress";

export const Route = createFileRoute("/api/public/progress")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getProgress",
        // The phone's own today, so the streak and the week follow the family's calendar day.
        input: z.object({ today: IsoDay }),
        output: z.object({
          children: z.array(
            z.object({
              childId: z.uuid(),
              name: z.string(),
              color: z.string(),
              totalCompleted: z.number(),
              level: z.number(),
              title: z.string(),
              xp: z.number(),
              xpToNext: z.number(),
              currentStreak: z.number(),
              streakBeforeToday: z.number(),
              longestStreak: z.number(),
              weekCompleted: z.number(),
              weekTotal: z.number(),
              perfectToday: z.boolean(),
              weekDays: z.array(z.object({ date: IsoDay, planned: z.number(), completed: z.number(), perfect: z.boolean() })),
              message: z.string(),
            }),
          ),
        }),
        handler: async ({ input, supabase }) => {
          const { fetchAllRows } = await import("@/lib/api-paging.server");
          const { data: children, error } = await supabase.from("children").select("id, name, color").order("created_at");
          if (error) throw error;
          const ids = (children ?? []).map((c) => c.id);
          if (ids.length === 0) return { children: [] };

          const [study, adhoc] = await Promise.all([
            fetchAllRows<{ task_date: string; completed: boolean; homework: { child_id: string; planning_status: string } }>((from, to) =>
              supabase
                .from("study_tasks")
                .select("task_date, completed, homework!inner(child_id, planning_status)")
                .in("homework.child_id", ids)
                .order("id")
                .range(from, to),
            ),
            fetchAllRows<{ child_id: string; task_date: string; completed: boolean }>((from, to) =>
              supabase.from("adhoc_tasks").select("child_id, task_date, completed").in("child_id", ids).order("id").range(from, to),
            ),
          ]);

          const byChild = new Map<string, ProgressTask[]>(ids.map((id) => [id, []]));
          for (const t of study) {
            // Homework still waiting in the inbox is not planned work yet.
            if (t.homework.planning_status === "pending") continue;
            byChild.get(t.homework.child_id)?.push({ date: t.task_date, completed: t.completed });
          }
          for (const t of adhoc) byChild.get(t.child_id)?.push({ date: t.task_date, completed: t.completed });

          return {
            children: (children ?? []).map((c) => ({
              childId: c.id,
              name: c.name,
              color: c.color,
              ...computeProgress(byChild.get(c.id) ?? [], input.today),
            })),
          };
        },
      }),
    ),
  },
});
