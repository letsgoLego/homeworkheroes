import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/activities/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteActivity",
        input: z.object({ id: z.uuid() }),
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ input, supabase }) => {
          // Only parents may remove an activity; the access rules filter a child's delete to no rows.
          const { data, error } = await supabase.from("activities").delete().eq("id", input.id).select("id");
          if (error) throw error;
          if (!data || data.length === 0) throw apiError(403, "Bara en förälder kan ta bort aktiviteten.");
          return { deleted: true };
        },
      }),
    ),
  },
});
