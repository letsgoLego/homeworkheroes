import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { IsoDay } from "@/lib/api-schemas/mobile";

export const Route = createFileRoute("/api/public/tasks")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createStudyTask",
        input: z.object({ homeworkId: z.uuid(), title: z.string().trim().min(1).max(160), taskDate: IsoDay }),
        output: z.object({
          id: z.uuid(),
          title: z.string(),
          taskDate: z.string(),
          snoozedUntil: z.string().nullable(),
          completed: z.boolean(),
        }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("study_tasks")
            .insert({ homework_id: input.homeworkId, title: input.title, task_date: input.taskDate })
            .select("id, title, task_date, snoozed_until, completed")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            title: data.title,
            taskDate: data.task_date,
            snoozedUntil: data.snoozed_until,
            completed: data.completed,
          };
        },
      }),
    ),
  },
});
