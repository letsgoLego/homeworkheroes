import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { CoachCardSchema } from "@/lib/api-schemas/mobile";
import { addDays, buildDayLoad } from "@/lib/coach-day-load";

const WEEKDAYS = ["söndag", "måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag"];
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const strList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export const Route = createFileRoute("/api/public/coach")({
  server: {
    handlers: apiHandlers(
      // The Pluggcoach itself lives in the homework-assistant function (shared with the web app);
      // this operation adds the child's coming days and passes the caller's own sign-in along.
      apiPost({
        name: "askPluggcoach",
        input: z.object({
          childId: z.uuid(),
          today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          messages: z
            .array(
              z.object({
                role: z.enum(["user", "assistant"]),
                text: z.string().max(4000),
                // A photo of the homework, as a data URL the coach reads.
                image: z.string().startsWith("data:image/").max(5_900_000).optional(),
              }),
            )
            .min(1)
            .max(12),
          current: CoachCardSchema.nullable().optional(),
        }),
        output: z.object({ card: CoachCardSchema }),
        handler: async ({ input, supabase, request }) => {
          const { data: child, error: childErr } = await supabase
            .from("children")
            .select("id")
            .eq("id", input.childId)
            .maybeSingle();
          if (childErr) throw childErr;
          if (!child) throw apiError(404, "Barnet hittades inte.");

          const until = addDays(input.today, 20);
          const [tasksRes, activitiesRes] = await Promise.all([
            supabase
              .from("study_tasks")
              .select("task_date, snoozed_until, homework!inner(child_id)")
              .eq("homework.child_id", input.childId)
              .eq("completed", false)
              .gte("task_date", addDays(input.today, -30))
              .lte("task_date", until),
            supabase
              .from("activities")
              .select("title, emoji, start_time, weekdays, specific_date, end_date, excluded_dates")
              .eq("child_id", input.childId),
          ]);
          if (tasksRes.error) throw tasksRes.error;
          if (activitiesRes.error) throw activitiesRes.error;

          const dayLoad = buildDayLoad(
            input.today,
            21,
            (tasksRes.data ?? []).map((t) => ({ date: t.snoozed_until ?? t.task_date })),
            (activitiesRes.data ?? []).map((a) => ({
              title: a.title,
              emoji: a.emoji,
              startTime: a.start_time,
              weekdays: a.weekdays ?? [],
              specificDate: a.specific_date,
              endDate: a.end_date,
              excludedDates: a.excluded_dates ?? [],
            })),
          );

          const url = process.env["SUPABASE_URL"];
          const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
          const authorization = request.headers.get("Authorization");
          if (!url || !key || !authorization) throw apiError(500, "Pluggcoachen är inte tillgänglig.");

          const c = input.current;
          const res = await fetch(`${url}/functions/v1/homework-assistant`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: authorization, apikey: key },
            body: JSON.stringify({
              messages: input.messages,
              today: input.today,
              weekday: WEEKDAYS[new Date(`${input.today}T00:00:00Z`).getUTCDay()] ?? "",
              dayLoad,
              current: c
                ? {
                    title: c.title,
                    subject: c.subject,
                    homework_type: c.homeworkType,
                    due_date: c.dueDate,
                    description: c.description,
                    bring_items: c.bringItems,
                    study_plan: c.studyPlan,
                  }
                : null,
            }),
          });
          const body = (await res.json().catch(() => null)) as { card?: Record<string, unknown>; error?: string } | null;
          if (!res.ok || !body?.card) {
            const status = res.status === 429 || res.status === 402 || res.status === 401 ? res.status : 502;
            throw apiError(status, str(body?.error) ?? "Pluggcoachen kunde inte svara. Försök igen.");
          }

          const card = body.card;
          const plan = Array.isArray(card["study_plan"]) ? (card["study_plan"] as Record<string, unknown>[]) : [];
          return {
            card: {
              title: str(card["title"]),
              subject: str(card["subject"]),
              homeworkType: str(card["homework_type"]),
              dueDate: str(card["due_date"]),
              description: str(card["description"]),
              bringItems: strList(card["bring_items"]),
              studyPlan: plan
                .map((p) => ({ title: str(p["title"]) ?? "", date: str(p["date"]) ?? "" }))
                .filter((p) => p.title && /^\d{4}-\d{2}-\d{2}$/.test(p.date)),
              question: str(card["question"]),
              quickReplies: strList(card["quick_replies"]),
              ready: card["ready"] === true,
            },
          };
        },
      }),
    ),
  },
});
