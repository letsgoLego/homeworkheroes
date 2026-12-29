import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPut } from "@/lib/api-route";
import { IsoDay } from "@/lib/api-schemas/mobile";

export const Route = createFileRoute("/api/public/inbox/$id")({
  server: {
    handlers: apiHandlers(
      // Plan an inbox homework: every part gets a day, and it becomes ordinary homework.
      apiPut({
        name: "planInboxHomework",
        input: z.object({
          id: z.uuid(),
          assignments: z.array(z.object({ title: z.string().trim().min(1).max(160), date: IsoDay })).min(1).max(15),
        }),
        output: z.object({ planned: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { data: hw, error: hwErr } = await supabase
            .from("homework")
            .select("id, due_date, planning_status")
            .eq("id", input.id)
            .maybeSingle();
          if (hwErr) throw hwErr;
          if (!hw) throw apiError(404, "Läxan hittades inte.");
          if (hw.planning_status !== "pending") throw apiError(409, "Läxan är redan planerad.");
          if (input.assignments.some((a) => a.date > hw.due_date)) {
            throw apiError(409, "Ett pluggpass ligger efter läxans datum.");
          }
          const { error: taskErr } = await supabase
            .from("study_tasks")
            .insert(input.assignments.map((a) => ({ homework_id: hw.id, title: a.title, task_date: a.date })));
          if (taskErr) throw taskErr;
          const { error } = await supabase
            .from("homework")
            .update({ planning_status: "planned", planned_at: new Date().toISOString() })
            .eq("id", hw.id);
          if (error) throw error;
          await supabase.from("homework_plan_items").delete().eq("homework_id", hw.id);
          return { planned: true };
        },
      }),
    ),
  },
});
