import { useMemo, useState } from 'react';
import { Bell, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useYearReview } from '@/hooks/queries/useYearReview';
import { computeParentReview, computeStudentReview, getReviewYear, isYearReviewSeason } from '@/lib/yearReview';
import { track } from '@/lib/analytics';
import { YearReviewStory } from './YearReviewStory';

interface YearReviewCardProps {
  isChild: boolean;
  children: { id: string; name: string }[];
  activeChildId: string | null;
}

/** Shown on the Today screen from 15 December to 15 January. */
export function YearReviewCard({ isChild, children, activeChildId }: YearReviewCardProps) {
  const { user } = useAuth();
  const [edition, setEdition] = useState<'student' | 'parent' | null>(null);

  const now = useMemo(() => new Date(), []);
  const year = getReviewYear(now);
  const childIds = useMemo(() => children.map((c) => c.id), [children]);
  const activeChild = children.find((c) => c.id === activeChildId) ?? null;

  const { data, isLoading, isError } = useYearReview(childIds, year, isChild ? undefined : user?.id, edition !== null);

  const student = useMemo(
    () => (data && activeChild ? computeStudentReview(data.homework, data.adhocTasks, activeChild.id, year) : undefined),
    [data, activeChild, year],
  );
  const parent = useMemo(
    () => (data ? computeParentReview(data.homework, data.adhocTasks, children, data.nudgesSent, year) : undefined),
    [data, children, year],
  );

  if (!isYearReviewSeason(now) || children.length === 0) return null;

  const open = (which: 'student' | 'parent') => {
    track('year_review_opened', { edition: which });
    setEdition(which);
  };

  return (
    <>
      <div className="rounded-2xl bg-gradient-to-br from-primary to-accent p-5 text-primary-foreground shadow-card">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-background/20 px-2.5 py-1 text-xs font-bold">
          <Bell className="h-3.5 w-3.5" /> Nyhet · Din årsåterblick
        </div>
        <div className="flex items-start gap-3">
          <Sparkles className="mt-1 h-6 w-6 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold leading-tight">Årsåterblick {year} är här</h2>
            <p className="mt-1 text-sm font-semibold opacity-90">
              {isChild ? 'Se dina rekord och din pluggstil – dela ditt år med vänner.' : 'Se hur läxåret gick – och dela familjens höjdpunkter.'}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {!isChild && (
            <button onClick={() => open('parent')} className="rounded-full bg-background px-4 py-2 text-sm font-bold text-foreground">
              Föräldrakollen
            </button>
          )}
          {activeChild && (
            <button
              onClick={() => open('student')}
              className={
                isChild
                  ? 'rounded-full bg-background px-4 py-2 text-sm font-bold text-foreground'
                  : 'rounded-full bg-background/20 px-4 py-2 text-sm font-bold'
              }
            >
              {isChild ? 'Visa mitt år' : `${activeChild.name}s år`}
            </button>
          )}
        </div>
      </div>

      <YearReviewStory
        open={edition !== null}
        onClose={() => setEdition(null)}
        edition={edition ?? 'student'}
        name={activeChild?.name ?? ''}
        year={year}
        loading={isLoading}
        failed={isError}
        student={student}
        parent={parent}
      />
    </>
  );
}
