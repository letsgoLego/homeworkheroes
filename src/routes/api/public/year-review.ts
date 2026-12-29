import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { IsoDay } from "@/lib/api-schemas/mobile";
import {
  computeParentReview,
  computeStudentReview,
  getReviewYear,
  isYearReviewSeason,
  type ReviewAdhoc,
  type ReviewHomework,
} from "@/lib/yearReview";
import { parentSlides, studentSlides } from "@/lib/yearReviewSlides";

const Slide = z.object({
  key: z.string(),
  tone: z.enum(["teal", "coral", "sun", "violet", "green"]),
  emoji: z.string(),
  kicker: z.string(),
  title: z.string(),
  body: z.string().nullable(),
  chips: z.array(z.string()),
});
const toSlide = (s: ReturnType<typeof studentSlides>[number]) => ({
  key: s.key,
  tone: s.tone,
  emoji: s.emoji,
  kicker: s.kicker,
  title: s.title,
  body: s.body ?? null,
  chips: s.chips ?? [],
});

// The hour a task was ticked off is read in Swedish time, whatever clock the server runs on.
const stockholm = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});
function localStamp(iso: string | null): string | null {
  if (!iso) return null;
  const parts = Object.fromEntries(stockholm.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parts["year"]}-${parts["month"]}-${parts["day"]}T${parts["hour"]}:${parts["minute"]}:${parts["second"]}`;
}

export const Route = createFileRoute("/api/public/year-review")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getYearReview",
        input: z.object({ today: IsoDay }),
        output: z.object({
          /** Shown from 15 December to 15 January. */
          inSeason: z.boolean(),
          year: z.number(),
          students: z.array(z.object({ childId: z.uuid(), name: z.string(), slides: z.array(Slide) })),
          /** The family edition; null for a child. */
          parent: z.array(Slide).nullable(),
        }),
        handler: async ({ input, supabase, userId }) => {
          const now = new Date(`${input.today}T12:00:00`);
          const year = getReviewYear(now);
          if (!isYearReviewSeason(now)) return { inSeason: false, year, students: [], parent: null };

          const { fetchAllRows } = await import("@/lib/api-paging.server");
          const [{ data: roleRows }, { data: childRows, error: childErr }] = await Promise.all([
            supabase.from("user_roles").select("role, child_id").eq("user_id", userId),
            supabase.from("children").select("id, name").order("created_at"),
          ]);
          if (childErr) throw childErr;
          const childRole = (roleRows ?? []).find((r) => r.role === "child");
          const isChild = Boolean(childRole) && !(roleRows ?? []).some((r) => r.role === "parent");
          const children = (childRows ?? []).filter((c) => !isChild || c.id === childRole?.child_id);
          const ids = children.map((c) => c.id);
          if (ids.length === 0) return { inSeason: true, year, students: [], parent: null };

          const yearStart = `${year}-01-01`;
          const [homeworkRows, adhocRows, nudges] = await Promise.all([
            fetchAllRows<{
              id: string;
              child_id: string;
              subject: string;
              due_date: string;
              homework_type: string;
              completed: boolean;
              created_at: string;
              planning_status: string;
              study_tasks: { task_date: string; completed: boolean; completed_at: string | null }[];
            }>((from, to) =>
              supabase
                .from("homework")
                .select(
                  "id, child_id, subject, due_date, homework_type, completed, created_at, planning_status, study_tasks(task_date, completed, completed_at)",
                )
                .in("child_id", ids)
                .gte("due_date", yearStart)
                // Study sessions in December can belong to homework due in January.
                .lte("due_date", `${year + 1}-01-31`)
                .order("id")
                .range(from, to),
            ),
            fetchAllRows<ReviewAdhoc>((from, to) =>
              supabase
                .from("adhoc_tasks")
                .select("child_id, task_date, completed, completed_at")
                .in("child_id", ids)
                .gte("task_date", yearStart)
                .lte("task_date", `${year}-12-31`)
                .order("id")
                .range(from, to),
            ),
            isChild
              ? Promise.resolve({ count: 0, error: null })
              : supabase
                  .from("nudges")
                  .select("id", { count: "exact", head: true })
                  .eq("from_user_id", userId)
                  .gte("created_at", `${yearStart}T00:00:00`)
                  .lt("created_at", `${year + 1}-01-01T00:00:00`),
          ]);
          if (nudges.error) throw nudges.error;

          const homework: ReviewHomework[] = homeworkRows
            .filter((hw) => hw.planning_status !== "pending")
            .map((hw) => ({
              id: hw.id,
              child_id: hw.child_id,
              subject: hw.subject,
              due_date: hw.due_date,
              homework_type: hw.homework_type,
              completed: hw.completed,
              created_at: hw.created_at,
              tasks: (hw.study_tasks ?? []).map((t) => ({ ...t, completed_at: localStamp(t.completed_at) })),
            }));
          const adhoc = adhocRows.map((t) => ({ ...t, completed_at: localStamp(t.completed_at) }));

          return {
            inSeason: true,
            year,
            students: children.map((c) => ({
              childId: c.id,
              name: c.name,
              slides: studentSlides(c.name, year, computeStudentReview(homework, adhoc, c.id, year)).map(toSlide),
            })),
            parent: isChild
              ? null
              : parentSlides(year, computeParentReview(homework, adhoc, children, nudges.count ?? 0, year)).map(toSlide),
          };
        },
      }),
    ),
  },
});
