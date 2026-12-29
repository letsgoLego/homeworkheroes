import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/pack-items/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteRecurringPackItem",
        input: z.object({ id: z.uuid() }),
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("recurring_pack_items").delete().eq("id", input.id).select("id");
          if (error) throw error;
          if (!data || data.length === 0) throw apiError(404, "Packsaken hittades inte.");
          return { deleted: true };
        },
      }),
    ),
  },
});
