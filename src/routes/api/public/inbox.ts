import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { HOMEWORK_SUBJECTS, HOMEWORK_TYPES, IsoDay } from "@/lib/api-schemas/mobile";

// Homework a parent has sent that the child has not yet spread over days.
const InboxItem = z.object({
  id: z.uuid(),
  childId: z.uuid(),
  childName: z.string(),
  title: z.string(),
  subject: z.string(),
  homeworkType: z.string(),
  description: z.string().nullable(),
  dueDate: z.string(),
  /** The parts the parent listed; empty when the child plans the homework as one piece. */
  items: z.array(z.string()),
});

export const Route = createFileRoute("/api/public/inbox")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listInbox",
        output: z.object({ items: z.array(InboxItem) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("homework")
            .select("id, child_id, title, subject, homework_type, description, due_date, children(name), homework_plan_items(title, sort_order)")
            .eq("planning_status", "pending")
            .eq("completed", false)
            .order("due_date", { ascending: true })
            .order("id", { ascending: true });
          if (error) throw error;
          return {
            items: (data ?? []).map((h) => ({
              id: h.id,
              childId: h.child_id,
              childName: h.children?.name ?? "",
              title: h.title,
              subject: h.subject,
              homeworkType: h.homework_type,
              description: h.description,
              dueDate: h.due_date,
              items: [...(h.homework_plan_items ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.title),
            })),
          };
        },
      }),
      // A parent sends homework to the child's inbox; the child picks the days.
      apiPost({
        name: "sendHomeworkToChild",
        input: z.object({
          childId: z.uuid(),
          title: z.string().trim().min(1).max(160),
          subject: z.enum(HOMEWORK_SUBJECTS),
          homeworkType: z.enum(HOMEWORK_TYPES).default("inlamning"),
          description: z.string().trim().max(1000).optional(),
          dueDate: IsoDay,
          items: z.array(z.string().trim().min(1).max(160)).max(10).optional(),
        }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("homework")
            .insert({
              child_id: input.childId,
              title: input.title,
              subject: input.subject,
              homework_type: input.homeworkType,
              description: input.description ?? null,
              due_date: input.dueDate,
              planning_status: "pending",
              created_by: userId,
            })
            .select("id")
            .single();
          if (error || !data) {
            if (error?.message?.includes("FREE_LIMIT") || error?.message?.includes("free_homework_limit")) {
              throw apiError(402, "Gratisgränsen på 3 aktiva läxor per barn är nådd.");
            }
            throw error ?? apiError(500, "Kunde inte skicka läxan.");
          }
          if (input.items && input.items.length > 0) {
            const { error: itemsErr } = await supabase
              .from("homework_plan_items")
              .insert(input.items.map((title, i) => ({ homework_id: data.id, title, sort_order: i })));
            if (itemsErr) throw itemsErr;
          }
          return { id: data.id };
        },
      }),
    ),
  },
});
