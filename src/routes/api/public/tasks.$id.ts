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
        }),
        handler: async ({ input, supabase }) => {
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
          return { id: data.id, completed: data.completed, snoozedUntil: data.snoozed_until };
        },
      }),
    ),
  },
});