import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import { HOMEWORK_SUBJECTS, HOMEWORK_TYPES, HomeworkSchema } from "@/lib/api-schemas/mobile";

export const Route = createFileRoute("/api/public/homeworks/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getHomework",
        input: z.object({ id: z.uuid() }),
        output: z.object({
          homework: HomeworkSchema,
          tasks: z.array(
            z.object({
              id: z.uuid(),
              title: z.string(),
              taskDate: z.string(),
              snoozedUntil: z.string().nullable(),
              completed: z.boolean(),
            }),
          ),
        }),
        handler: async ({ input, supabase }) => {
          const { data: hw, error } = await supabase
            .from("homework")
            .select("id, child_id, title, subject, homework_type, description, due_date, completed, bring_to_school")
            .eq("id", input.id)
            .maybeSingle();
          if (error?.message?.includes("free_homework_limit")) {
            throw apiError(402, "Gratisgränsen på 3 aktiva läxor per barn är nådd.");
          }
          if (error) throw error;
          if (!hw) throw apiError(404, "Läxan hittades inte.");

          const { data: tasks } = await supabase
            .from("study_tasks")
            .select("id, title, task_date, snoozed_until, completed")
            .eq("homework_id", hw.id)
            .order("task_date", { ascending: true });

          return {
            homework: {
              id: hw.id,
              childId: hw.child_id,
              title: hw.title,
              subject: hw.subject,
              homeworkType: hw.homework_type,
              description: hw.description,
              dueDate: hw.due_date,
              completed: hw.completed,
              bringToSchool: hw.bring_to_school ?? [],
            },
            tasks: (tasks ?? []).map((t) => ({
              id: t.id,
              title: t.title,
              taskDate: t.task_date,
              snoozedUntil: t.snoozed_until,
              completed: t.completed,
            })),
          };
        },
      }),
      apiPatch({
        name: "updateHomework",
        input: z.object({
          id: z.uuid(),
          completed: z.boolean().optional(),
          title: z.string().trim().min(1).max(160).optional(),
          dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
          subject: z.enum(HOMEWORK_SUBJECTS).optional(),
          homeworkType: z.enum(HOMEWORK_TYPES).optional(),
          description: z.string().trim().max(1000).nullable().optional(),
          bringToSchool: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
        }),
        output: HomeworkSchema,
        handler: async ({ input, supabase }) => {
          const { id, dueDate, homeworkType, bringToSchool, ...rest } = input;
          const patch = withoutUndefined({
            ...rest,
            due_date: dueDate,
            homework_type: homeworkType,
            bring_to_school: bringToSchool,
            completed_at: rest.completed === undefined ? undefined : rest.completed ? new Date().toISOString() : null,
          });
          const { data: hw, error } = await supabase
            .from("homework")
            .update(patch)
            .eq("id", id)
            .select("id, child_id, title, subject, homework_type, description, due_date, completed, bring_to_school")
            .maybeSingle();
          if (error) throw error;
          if (!hw) throw apiError(404, "Läxan hittades inte.");
          return {
            id: hw.id,
            childId: hw.child_id,
            title: hw.title,
            subject: hw.subject,
            homeworkType: hw.homework_type,
            description: hw.description,
            dueDate: hw.due_date,
            completed: hw.completed,
            bringToSchool: hw.bring_to_school ?? [],
          };
        },
      }),
      apiDelete({
        name: "deleteHomework",
        input: z.object({ id: z.uuid() }),
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("homework").delete().eq("id", input.id).select("id");
          if (error) throw error;
          if (!data || data.length === 0) throw apiError(404, "Läxan hittades inte.");
          return { deleted: true };
        },
      }),
    ),
  },
});