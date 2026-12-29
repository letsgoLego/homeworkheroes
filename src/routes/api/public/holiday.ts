import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost, apiPut } from "@/lib/api-route";
import { IsoDay } from "@/lib/api-schemas/mobile";
import { addDays } from "@/lib/coach-day-load";
import { computeHoliday } from "@/lib/holiday";

const GOAL_TYPES = ["count_per_day", "minutes_per_day", "checkbox_per_day", "total_for_holiday"] as const;
const GOAL_COLORS = ["#2eb8a6", "#f59e0b", "#ec4899", "#8b5cf6", "#3b82f6", "#10b981"];

const Holiday = z.object({
  childId: z.uuid(),
  active: z.boolean(),
  endsAt: z.string().nullable(),
  xp: z.number(),
  level: z.number(),
  title: z.string(),
  xpInLevel: z.number(),
  xpToNext: z.number(),
  perfectDays: z.array(z.string()),
  perfectToday: z.boolean(),
  goals: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      emoji: z.string(),
      type: z.enum(GOAL_TYPES),
      dailyTarget: z.number().nullable(),
      totalTarget: z.number().nullable(),
      color: z.string(),
      today: z.number(),
      streak: z.number(),
      total: z.number(),
      last7: z.array(z.object({ date: z.string(), value: z.number(), hit: z.boolean() })),
    }),
  ),
});

type Db = Parameters<Parameters<typeof apiGet>[0]["handler"]>[0]["supabase"];

async function readHoliday(supabase: Db, childId: string, today: string): Promise<z.input<typeof Holiday>> {
  const [{ data: mode, error: modeErr }, { data: goalRows, error: goalErr }] = await Promise.all([
    supabase.from("holiday_modes").select("active, ends_at").eq("child_id", childId).maybeSingle(),
    supabase
      .from("holiday_goals")
      .select("id, name, emoji, type, daily_target, total_target, color")
      .eq("child_id", childId)
      .eq("archived", false)
      .order("sort_order"),
  ]);
  if (modeErr) throw modeErr;
  if (goalErr) throw goalErr;
  const goals = goalRows ?? [];
  const { data: entryRows, error: entryErr } =
    goals.length > 0
      ? await supabase
          .from("holiday_goal_entries")
          .select("goal_id, entry_date, value")
          .in("goal_id", goals.map((g) => g.id))
          .gte("entry_date", addDays(today, -60))
      : { data: [], error: null };
  if (entryErr) throw entryErr;

  const stats = computeHoliday(
    goals.map((g) => ({ id: g.id, type: g.type, dailyTarget: g.daily_target })),
    (entryRows ?? []).map((e) => ({ goalId: e.goal_id, date: e.entry_date, value: e.value })),
    today,
  );
  return {
    childId,
    // A holiday past its end date is over, as on the web.
    active: Boolean(mode?.active) && (!mode?.ends_at || mode.ends_at >= today),
    endsAt: mode?.ends_at ?? null,
    xp: stats.xp,
    level: stats.level,
    title: stats.title,
    xpInLevel: stats.xpInLevel,
    xpToNext: stats.xpToNext,
    perfectDays: stats.perfectDays,
    perfectToday: stats.perfectToday,
    goals: goals.map((g) => {
      const s = stats.perGoal.find((p) => p.goalId === g.id);
      return {
        id: g.id,
        name: g.name,
        emoji: g.emoji,
        type: g.type,
        dailyTarget: g.daily_target,
        totalTarget: g.total_target,
        color: g.color,
        today: s?.today ?? 0,
        streak: s?.streak ?? 0,
        total: s?.total ?? 0,
        last7: s?.last7 ?? [],
      };
    }),
  };
}

export const Route = createFileRoute("/api/public/holiday")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getHoliday",
        input: z.object({ childId: z.uuid(), today: IsoDay }),
        output: Holiday,
        handler: ({ input, supabase }) => readHoliday(supabase, input.childId, input.today),
      }),
      // Start or end Lov-läge for a child.
      apiPut({
        name: "setHolidayMode",
        input: z.object({ childId: z.uuid(), today: IsoDay, active: z.boolean(), endsAt: IsoDay.nullable().optional() }),
        output: Holiday,
        handler: async ({ input, supabase, userId }) => {
          const { error } = input.active
            ? await supabase.from("holiday_modes").upsert(
                {
                  child_id: input.childId,
                  active: true,
                  started_at: new Date().toISOString(),
                  ends_at: input.endsAt ?? null,
                  created_by: userId,
                },
                { onConflict: "child_id" },
              )
            : await supabase.from("holiday_modes").update({ active: false, ends_at: null }).eq("child_id", input.childId);
          if (error) throw error;
          return readHoliday(supabase, input.childId, input.today);
        },
      }),
      // Add a goal (at most three per child), change one, remove one, or log a day's value.
      apiPost({
        name: "changeHoliday",
        input: z.object({
          childId: z.uuid(),
          today: IsoDay,
          addGoal: z
            .object({
              name: z.string().trim().min(1).max(60),
              emoji: z.string().trim().min(1).max(8),
              type: z.enum(GOAL_TYPES),
              dailyTarget: z.int().min(1).max(1000).nullable().optional(),
              totalTarget: z.int().min(1).max(100000).nullable().optional(),
            })
            .optional(),
          updateGoal: z
            .object({
              goalId: z.uuid(),
              name: z.string().trim().min(1).max(60).optional(),
              emoji: z.string().trim().min(1).max(8).optional(),
              dailyTarget: z.int().min(1).max(1000).nullable().optional(),
              totalTarget: z.int().min(1).max(100000).nullable().optional(),
            })
            .optional(),
          removeGoalId: z.uuid().optional(),
          setEntry: z.object({ goalId: z.uuid(), date: IsoDay, value: z.int().min(0).max(100000) }).optional(),
        }),
        output: Holiday,
        handler: async ({ input, supabase }) => {
          if (input.addGoal) {
            const { count, error: countErr } = await supabase
              .from("holiday_goals")
              .select("id", { count: "exact", head: true })
              .eq("child_id", input.childId)
              .eq("archived", false);
            if (countErr) throw countErr;
            if ((count ?? 0) >= 3) throw apiError(409, "Max 3 mål per lov.");
            const { error } = await supabase.from("holiday_goals").insert({
              child_id: input.childId,
              name: input.addGoal.name,
              emoji: input.addGoal.emoji,
              type: input.addGoal.type,
              daily_target: input.addGoal.dailyTarget ?? null,
              total_target: input.addGoal.totalTarget ?? null,
              color: GOAL_COLORS[(count ?? 0) % GOAL_COLORS.length] ?? "#2eb8a6",
              sort_order: count ?? 0,
            });
            if (error) throw error;
          }
          if (input.updateGoal) {
            const { goalId, name, emoji, dailyTarget, totalTarget } = input.updateGoal;
            const patch: { name?: string; emoji?: string; daily_target?: number | null; total_target?: number | null } = {};
            if (name !== undefined) patch.name = name;
            if (emoji !== undefined) patch.emoji = emoji;
            if (dailyTarget !== undefined) patch.daily_target = dailyTarget;
            if (totalTarget !== undefined) patch.total_target = totalTarget;
            const { error } = await supabase.from("holiday_goals").update(patch).eq("id", goalId).eq("child_id", input.childId);
            if (error) throw error;
          }
          if (input.removeGoalId) {
            const { error } = await supabase
              .from("holiday_goals")
              .update({ archived: true })
              .eq("id", input.removeGoalId)
              .eq("child_id", input.childId);
            if (error) throw error;
          }
          if (input.setEntry) {
            const { error } = await supabase
              .from("holiday_goal_entries")
              .upsert(
                { goal_id: input.setEntry.goalId, entry_date: input.setEntry.date, value: input.setEntry.value },
                { onConflict: "goal_id,entry_date" },
              );
            if (error) throw error;
          }
          return readHoliday(supabase, input.childId, input.today);
        },
      }),
    ),
  },
});
