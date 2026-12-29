import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { activityOnDate } from "@/lib/coach-day-load";
import { ActivitySchema, ExtraTaskSchema, HomeworkSchema, PackItemSchema, StudyTaskSchema } from "@/lib/api-schemas/mobile";

function isoDateToday(): string {
  return new Date().toISOString().slice(0, 10);
}

// Weekdays are stored as 0 = Sunday … 6 = Saturday, the same numbers the web app writes.
function weekdayNumber(dateStr: string): number {
  return new Date(`${dateStr}T12:00:00Z`).getUTCDay();
}

export const Route = createFileRoute("/api/public/today")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getToday",
        input: z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }),
        output: z.object({
          date: z.string(),
          tasks: z.array(StudyTaskSchema),
          overdueTasks: z.array(StudyTaskSchema),
          upcomingHomeworks: z.array(HomeworkSchema),
          activities: z.array(ActivitySchema),
          packItems: z.array(PackItemSchema),
          extraTasks: z.array(ExtraTaskSchema),
        }),
        handler: async ({ input, supabase }) => {
          const date = input.date ?? isoDateToday();
          const wd = weekdayNumber(date);

          const { data: childrenData, error: cErr } = await supabase
            .from("children")
            .select("id, name, color");
          if (cErr) throw cErr;
          const childMap = new Map((childrenData ?? []).map((c) => [c.id, c]));
          const childIds = Array.from(childMap.keys());

          if (childIds.length === 0) {
            return { date, tasks: [], overdueTasks: [], upcomingHomeworks: [], activities: [], packItems: [], extraTasks: [] };
          }

          const { data: hwData, error: hwErr } = await supabase
            .from("homework")
            .select("id, child_id, title, subject, homework_type, description, due_date, completed, bring_to_school")
            .in("child_id", childIds)
            // Homework still waiting in the child's inbox is not planned work yet.
            .neq("planning_status", "pending")
            .order("due_date", { ascending: true });
          if (hwErr) throw hwErr;
          const hwMap = new Map((hwData ?? []).map((h) => [h.id, h]));
          const hwIds = Array.from(hwMap.keys());

          const { data: taskRows } =
            hwIds.length > 0
              ? await supabase
                  .from("study_tasks")
                  .select("id, homework_id, title, task_date, snoozed_until, completed")
                  .in("homework_id", hwIds)
                  .order("task_date", { ascending: true })
              : { data: [] };

          const tasks: z.input<typeof StudyTaskSchema>[] = [];
          const overdueTasks: z.input<typeof StudyTaskSchema>[] = [];

          for (const t of taskRows ?? []) {
            const hw = hwMap.get(t.homework_id);
            if (!hw) continue;
            const child = childMap.get(hw.child_id);
            if (!child) continue;
            const effectiveDate = t.snoozed_until ?? t.task_date;
            const mapped: z.input<typeof StudyTaskSchema> = {
              id: t.id,
              homeworkId: hw.id,
              homeworkTitle: hw.title,
              subject: hw.subject,
              homeworkType: hw.homework_type,
              dueDate: hw.due_date,
              childId: child.id,
              childName: child.name,
              childColor: child.color,
              title: t.title,
              taskDate: t.task_date,
              snoozedUntil: t.snoozed_until,
              completed: t.completed,
            };
            if (effectiveDate === date) {
              tasks.push(mapped);
            } else if (!t.completed && effectiveDate < date) {
              overdueTasks.push(mapped);
            }
          }

          const { data: actRows } = await supabase
            .from("activities")
            .select("id, child_id, title, emoji, start_time, end_time, weekdays, specific_date, pack_items, excluded_dates, end_date")
            .in("child_id", childIds);

          const activities: z.input<typeof ActivitySchema>[] = [];
          const packItems: z.input<typeof PackItemSchema>[] = [];

          for (const a of actRows ?? []) {
            const matchesDate = activityOnDate(
              {
                title: a.title,
                emoji: a.emoji,
                startTime: a.start_time,
                weekdays: a.weekdays ?? [],
                specificDate: a.specific_date,
                endDate: a.end_date,
                excludedDates: a.excluded_dates ?? [],
              },
              date,
            );
            if (!matchesDate) continue;
            activities.push({
              id: a.id,
              childId: a.child_id,
              title: a.title,
              emoji: a.emoji,
              startTime: a.start_time,
              endTime: a.end_time,
              weekdays: a.weekdays ?? [],
              specificDate: a.specific_date,
              packItems: a.pack_items ?? [],
            });
            const child = childMap.get(a.child_id);
            for (const item of a.pack_items ?? []) {
              packItems.push({
                id: `act-${a.id}-${item}`,
                childId: a.child_id,
                childName: child?.name ?? "",
                label: item,
                source: "activity",
              });
            }
          }

          for (const hw of hwData ?? []) {
            if (!hw.completed && hw.due_date === date && hw.bring_to_school?.length) {
              const child = childMap.get(hw.child_id);
              for (const item of hw.bring_to_school) {
                packItems.push({
                  id: `hw-${hw.id}-${item}`,
                  childId: hw.child_id,
                  childName: child?.name ?? "",
                  label: item,
                  source: "homework",
                });
              }
            }
          }

          const { data: recPack } = await supabase
            .from("recurring_pack_items")
            .select("id, child_id, item_name, weekdays")
            .in("child_id", childIds);

          for (const p of recPack ?? []) {
            if (!(p.weekdays ?? []).includes(wd)) continue;
            const child = childMap.get(p.child_id);
            packItems.push({
              id: `rec-${p.id}`,
              childId: p.child_id,
              childName: child?.name ?? "",
              label: p.item_name,
              source: "recurring",
            });
          }

          const upcomingHomeworks = (hwData ?? [])
            .filter((h) => !h.completed && h.due_date >= date)
            .slice(0, 12)
            .map((h) => ({
              id: h.id,
              childId: h.child_id,
              title: h.title,
              subject: h.subject,
              homeworkType: h.homework_type,
              description: h.description,
              dueDate: h.due_date,
              completed: h.completed,
              bringToSchool: h.bring_to_school ?? [],
            }));

          const { data: extraRows, error: extraErr } = await supabase
            .from("adhoc_tasks")
            .select("id, child_id, title, task_date, completed")
            .in("child_id", childIds)
            .eq("task_date", date)
            .order("created_at", { ascending: true });
          if (extraErr) throw extraErr;
          const extraTasks = (extraRows ?? []).map((t) => ({
            id: t.id,
            childId: t.child_id,
            childName: childMap.get(t.child_id)?.name ?? "",
            title: t.title,
            taskDate: t.task_date,
            completed: t.completed,
          }));

          return { date, tasks, overdueTasks, upcomingHomeworks, activities, packItems, extraTasks };
        },
      }),
    ),
  },
});