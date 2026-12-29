import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/extras/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateExtraTask",
        input: z.object({ id: z.uuid(), completed: z.boolean() }),
        output: z.object({ id: z.uuid(), completed: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("adhoc_tasks")
            .update({ completed: input.completed, completed_at: input.completed ? new Date().toISOString() : null })
            .eq("id", input.id)
            .select("id, completed")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Uppgiften hittades inte.");
          return data;
        },
      }),
      apiDelete({
        name: "deleteExtraTask",
        input: z.object({ id: z.uuid() }),
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("adhoc_tasks").delete().eq("id", input.id).select("id");
          if (error) throw error;
          if (!data || data.length === 0) throw apiError(404, "Uppgiften hittades inte.");
          return { deleted: true };
        },
      }),
    ),
  },
});
