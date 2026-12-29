import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { recurringStudyDates } from "@/lib/recurring-dates";
import { HOMEWORK_SUBJECTS, HOMEWORK_TYPES, HomeworkSchema, StudyPlanItemSchema } from "@/lib/api-schemas/mobile";

export const Route = createFileRoute("/api/public/homeworks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listHomeworks",
        output: z.object({ homeworks: z.array(HomeworkSchema) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("homework")
            .select("id, child_id, title, subject, homework_type, description, due_date, completed, bring_to_school")
            .neq("planning_status", "pending")
            .order("due_date", { ascending: true });
          if (error) throw error;
          return {
            homeworks: (data ?? []).map((h) => ({
              id: h.id,
              childId: h.child_id,
              title: h.title,
              subject: h.subject,
              homeworkType: h.homework_type,
              description: h.description,
              dueDate: h.due_date,
              completed: h.completed,
              bringToSchool: h.bring_to_school ?? [],
            })),
          };
        },
      }),
      apiPost({
        name: "createHomework",
        input: z.object({
          childId: z.uuid(),
          title: z.string().trim().min(1).max(160),
          subject: z.enum(HOMEWORK_SUBJECTS),
          homeworkType: z.enum(HOMEWORK_TYPES).default("inlamning"),
          description: z.string().trim().max(1000).optional(),
          dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          studyDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).min(1).max(10),
          // Named sessions from the Pluggcoach; replaces studyDates when given.
          studyPlan: z.array(StudyPlanItemSchema).max(10).optional(),
          bringToSchool: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
          // A recurring homework (a reading log): sessions on these weekdays for this many weeks,
          // counted from `startDate`, the phone's own today. Replaces dueDate and the study days.
          recurrence: z
            .object({
              weekdays: z.array(z.int().min(0).max(6)).min(1).max(7),
              weeks: z.int().min(1).max(20),
              startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            })
            .optional(),
        }),
        output: HomeworkSchema,
        handler: async ({ input, supabase, userId }) => {
          const rec = input.recurrence
            ? recurringStudyDates(input.recurrence.startDate, input.recurrence.weekdays, input.recurrence.weeks)
            : null;
          const { data: hw, error } = await supabase
            .from("homework")
            .insert({
              is_recurring: rec !== null,
              recurrence_days: input.recurrence?.weekdays ?? null,
              recurrence_end_date: rec?.endDate ?? null,
              child_id: input.childId,
              title: input.title,
              subject: input.subject,
              homework_type: input.homeworkType,
              description: input.description ?? null,
              due_date: rec?.endDate ?? input.dueDate,
              bring_to_school: input.bringToSchool ?? [],
              created_by: userId,
              planning_status: "planned",
            })
            .select("id, child_id, title, subject, homework_type, description, due_date, completed, bring_to_school")
            .single();
          if (error || !hw) {
            if (error?.message?.includes("FREE_LIMIT") || error?.message?.includes("free_homework_limit")) {
              throw apiError(402, "Gratisgränsen på 3 aktiva läxor per barn är nådd.");
            }
            throw error ?? apiError(500, "Kunde inte skapa läxan.");
          }

          const taskRows = rec
            ? rec.dates.map((d) => ({ homework_id: hw.id, title: input.title, task_date: d }))
            : input.studyPlan && input.studyPlan.length > 0
              ? input.studyPlan.map((p) => ({ homework_id: hw.id, title: p.title, task_date: p.date }))
              : input.studyDates.map((d, idx) => ({
                  homework_id: hw.id,
                  title: input.studyDates.length > 1 ? `Pass ${idx + 1}: ${input.title}` : input.title,
                  task_date: d,
                }));
          const { error: taskErr } = await supabase.from("study_tasks").insert(taskRows);
          if (taskErr) throw taskErr;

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
    ),
  },
});