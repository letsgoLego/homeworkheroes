import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ReviewAdhoc, ReviewHomework } from '@/lib/yearReview';

const PAGE = 500;

/** Reads every matching row, page by page, so a long year is never cut short. */
async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + PAGE - 1);
    if (error) throw error;
    if (!data || data.length === 0) return rows;
    rows.push(...data);
  }
}

export interface YearReviewData {
  homework: ReviewHomework[];
  adhocTasks: ReviewAdhoc[];
  nudgesSent: number;
}

async function fetchYearReview(childIds: string[], year: number, userId?: string): Promise<YearReviewData> {
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;
  // Study sessions in December can belong to homework due in January
  const dueEnd = `${year + 1}-01-31`;

  const [homeworkRows, adhocTasks, nudges] = await Promise.all([
    fetchAll<any>((from, to) =>
      supabase
        .from('homework')
        .select('id, child_id, subject, due_date, homework_type, completed, created_at, planning_status, study_tasks(task_date, completed, completed_at)')
        .in('child_id', childIds)
        .gte('due_date', yearStart)
        .lte('due_date', dueEnd)
        .order('id')
        .range(from, to),
    ),
    fetchAll<ReviewAdhoc>((from, to) =>
      supabase
        .from('adhoc_tasks')
        .select('child_id, task_date, completed, completed_at')
        .in('child_id', childIds)
        .gte('task_date', yearStart)
        .lte('task_date', yearEnd)
        .order('id')
        .range(from, to),
    ),
    userId
      ? supabase
          .from('nudges')
          .select('id', { count: 'exact', head: true })
          .eq('from_user_id', userId)
          .gte('created_at', `${yearStart}T00:00:00`)
          .lt('created_at', `${year + 1}-01-01T00:00:00`)
      : Promise.resolve({ count: 0, error: null }),
  ]);
  if (nudges.error) throw nudges.error;

  const homework: ReviewHomework[] = homeworkRows
    .filter((hw) => hw.planning_status !== 'pending')
    .map((hw) => ({
      id: hw.id,
      child_id: hw.child_id,
      subject: hw.subject,
      due_date: hw.due_date,
      homework_type: hw.homework_type,
      completed: hw.completed,
      created_at: hw.created_at,
      tasks: hw.study_tasks ?? [],
    }));

  return { homework, adhocTasks, nudgesSent: nudges.count ?? 0 };
}

export function useYearReview(childIds: string[], year: number, userId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['year-review', childIds, year, userId],
    queryFn: () => fetchYearReview(childIds, year, userId),
    enabled: enabled && childIds.length > 0,
    staleTime: 10 * 60 * 1000,
  });
}
