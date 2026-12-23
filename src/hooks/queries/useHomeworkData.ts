import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, subDays } from 'date-fns';
import type { Tables } from '@/integrations/supabase/types';

type Homework = Tables<'homework'>;
type StudyTask = Tables<'study_tasks'>;
type RecurringPackItem = Tables<'recurring_pack_items'>;
type AdhocTask = Tables<'adhoc_tasks'>;

export interface Activity {
  id: string;
  child_id: string;
  title: string;
  emoji: string;
  weekdays: number[];
  specific_date: string | null;
  start_time: string | null;
  end_time: string | null;
  excluded_dates: string[];
  pack_items: string[];
  end_date: string | null;
  created_at: string;
}


export interface HomeworkPlanItem {
  id: string;
  homework_id: string;
  title: string;
  sort_order: number;
}

export interface HomeworkWithTasks extends Homework {
  tasks: StudyTask[];
}

export interface InboxHomework extends Homework {
  tasks: StudyTask[];
  planItems: HomeworkPlanItem[];
}

interface HomeworkDataResult {
  homework: HomeworkWithTasks[];
  inboxHomework: InboxHomework[];
  recurringPackItems: RecurringPackItem[];
  adhocTasks: AdhocTask[];
  activities: Activity[];
}

async function fetchHomeworkData(childIds: string[]): Promise<HomeworkDataResult> {
  if (childIds.length === 0) {
    return { homework: [], inboxHomework: [], recurringPackItems: [], adhocTasks: [], activities: [] };
  }

  const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd');

  const [hwRes, packRes, adhocRes, actRes] = await Promise.all([
    supabase
      .from('homework')
      .select('*, study_tasks(*), homework_plan_items(*)')
      .in('child_id', childIds)
      .or(`due_date.gte.${thirtyDaysAgo},completed.eq.false`),
    supabase
      .from('recurring_pack_items')
      .select('*')
      .in('child_id', childIds),
    supabase
      .from('adhoc_tasks')
      .select('*')
      .in('child_id', childIds),
    supabase
      .from('activities')
      .select('*')
      .in('child_id', childIds),
  ]);

  if (hwRes.error) throw hwRes.error;
  if (packRes.error) throw packRes.error;
  if (adhocRes.error) throw adhocRes.error;
  if (actRes.error) throw actRes.error;

  const allHomework = (hwRes.data || []).map((hw: any) => ({
    ...hw,
    tasks: hw.study_tasks || [],
    planItems: (hw.homework_plan_items || []).sort(
      (a: HomeworkPlanItem, b: HomeworkPlanItem) => a.sort_order - b.sort_order
    ),
    study_tasks: undefined,
    homework_plan_items: undefined,
  }));

  const homework: HomeworkWithTasks[] = allHomework.filter(
    (hw: any) => hw.planning_status !== 'pending'
  );
  const inboxHomework: InboxHomework[] = allHomework.filter(
    (hw: any) => hw.planning_status === 'pending'
  );

  return {
    homework,
    inboxHomework,
    recurringPackItems: packRes.data || [],
    adhocTasks: adhocRes.data || [],
    activities: (actRes.data || []) as Activity[],
  };
}

export function useHomeworkData(childIds: string[]) {
  return useQuery({
    queryKey: ['homework-data', childIds],
    queryFn: () => fetchHomeworkData(childIds),
    enabled: childIds.length > 0,
    // Adding or removing a child changes the key; keep showing the old list meanwhile
    // so open dialogs (such as the child's sign-in step) are not thrown away.
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000, // 2 min
    gcTime: 10 * 60 * 1000,
  });
}
