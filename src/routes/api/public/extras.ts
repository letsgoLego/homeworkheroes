import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { ExtraTaskSchema, IsoDay } from "@/lib/api-schemas/mobile";

export const Route = createFileRoute("/api/public/extras")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createExtraTask",
        input: z.object({ childId: z.uuid(), title: z.string().trim().min(1).max(160), taskDate: IsoDay }),
        output: ExtraTaskSchema,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("adhoc_tasks")
            .insert({ child_id: input.childId, title: input.title, task_date: input.taskDate })
            .select("id, child_id, title, task_date, completed, children(name)")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            childId: data.child_id,
            childName: data.children?.name ?? "",
            title: data.title,
            taskDate: data.task_date,
            completed: data.completed,
          };
        },
      }),
    ),
  },
});
