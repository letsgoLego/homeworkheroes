import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/tasks/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateStudyTask",
        input: z.object({
          id: z.uuid(),
          completed: z.boolean().optional(),
          snoozedUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
        }),
        output: z.object({
          id: z.uuid(),
          completed: z.boolean(),
          snoozedUntil: z.string().nullable(),
          // True when this check-off finished the homework's last session, as on the web.
          homeworkCompleted: z.boolean(),
        }),
        handler: async ({ input, supabase }) => {
          const { data: task, error: taskErr } = await supabase
            .from("study_tasks")
            .select("id, homework_id, homework!inner(due_date, completed)")
            .eq("id", input.id)
            .maybeSingle();
          if (taskErr) throw taskErr;
          if (!task) throw apiError(404, "Pluggpasset hittades inte.");
          // Same rule as the web: a session is never postponed past the homework's date.
          if (input.snoozedUntil && input.snoozedUntil > task.homework.due_date) {
            throw apiError(409, "Kan inte skjuta upp förbi läxans datum.");
          }

          const update: { completed?: boolean; completed_at?: string | null; snoozed_until?: string | null } = {};
          if (input.completed !== undefined) {
            update.completed = input.completed;
            update.completed_at = input.completed ? new Date().toISOString() : null;
            if (input.completed) update.snoozed_until = null;
          }
          if (input.snoozedUntil !== undefined) {
            update.snoozed_until = input.snoozedUntil;
          }
          const { data, error } = await supabase
            .from("study_tasks")
            .update(update)
            .eq("id", input.id)
            .select("id, completed, snoozed_until")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Pluggpasset hittades inte.");

          // Checking off the last session finishes the homework; reopening one leaves it as it is (web rule).
          let homeworkCompleted = task.homework.completed;
          if (input.completed === true && !homeworkCompleted) {
            const { count, error: countErr } = await supabase
              .from("study_tasks")
              .select("id", { count: "exact", head: true })
              .eq("homework_id", task.homework_id)
              .eq("completed", false);
            if (countErr) throw countErr;
            if (count === 0) {
              const { error: hwErr } = await supabase
                .from("homework")
                .update({ completed: true, completed_at: new Date().toISOString() })
                .eq("id", task.homework_id);
              if (hwErr) throw hwErr;
              homeworkCompleted = true;
            }
          }
          return { id: data.id, completed: data.completed, snoozedUntil: data.snoozed_until, homeworkCompleted };
        },
      }),
    ),
  },
});