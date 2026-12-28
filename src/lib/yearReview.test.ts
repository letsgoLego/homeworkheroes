import { describe, expect, it } from 'vitest';
import {
  computeParentReview,
  computeStudentReview,
  getReviewYear,
  isYearReviewSeason,
  type ReviewAdhoc,
  type ReviewHomework,
  type ReviewTask,
} from './yearReview';

const at = (date: string, hour: number) => {
  const [y = 0, m = 1, d = 1] = date.split('-').map(Number);
  return new Date(y, m - 1, d, hour).toISOString();
};
const done = (date: string, hour = 16, doneOn = date): ReviewTask => ({
  task_date: date,
  completed: true,
  completed_at: at(doneOn, hour),
});
const open = (date: string): ReviewTask => ({ task_date: date, completed: false, completed_at: null });
const hw = (over: Partial<ReviewHomework>): ReviewHomework => ({
  id: Math.random().toString(36),
  child_id: 'alva',
  subject: 'math',
  due_date: '2026-03-10',
  homework_type: 'inlamning',
  completed: false,
  created_at: '2026-03-01T08:00:00Z',
  tasks: [],
  ...over,
});

describe('season and year', () => {
  it('shows the review from 15 December to 15 January only', () => {
    expect(isYearReviewSeason(new Date(2026, 11, 14))).toBe(false);
    expect(isYearReviewSeason(new Date(2026, 11, 15))).toBe(true);
    expect(isYearReviewSeason(new Date(2027, 0, 15))).toBe(true);
    expect(isYearReviewSeason(new Date(2027, 0, 16))).toBe(false);
  });

  it('covers the year that just ended when opened in January', () => {
    expect(getReviewYear(new Date(2026, 11, 22))).toBe(2026);
    expect(getReviewYear(new Date(2027, 0, 3))).toBe(2026);
  });
});

describe('student review', () => {
  it('counts only this child and this year', () => {
    const homework = [
      hw({ subject: 'math', completed: true, tasks: [done('2026-03-02'), done('2026-03-03'), done('2025-12-30')] }),
      hw({ subject: 'english', homework_type: 'forhor', completed: true, tasks: [done('2026-03-04')] }),
      hw({ child_id: 'melker', tasks: [done('2026-03-02')] }),
    ];
    const adhoc: ReviewAdhoc[] = [{ child_id: 'alva', ...done('2026-03-05') }];
    const r = computeStudentReview(homework, adhoc, 'alva', 2026);
    expect(r.completedTasks).toBe(4);
    expect(r.homeworkDone).toBe(2);
    expect(r.testsDone).toBe(1);
    expect(r.topSubject).toEqual({ subject: 'math', count: 2 });
  });

  it('finds the longest run of perfect days, skipping days without tasks', () => {
    const homework = [
      hw({
        tasks: [
          done('2026-03-02'),
          done('2026-03-03'),
          done('2026-03-06'), // 4–5 March had no tasks: the run continues
          open('2026-03-09'),
          done('2026-03-09'), // one task missed: not a perfect day
          done('2026-03-10'),
        ],
      }),
    ];
    const r = computeStudentReview(homework, [], 'alva', 2026);
    expect(r.longestStreak).toBe(3);
    expect(r.perfectDays).toBe(4);
  });

  it('counts tasks ticked off after their planned day as late but done', () => {
    const homework = [hw({ tasks: [done('2026-03-02', 16, '2026-03-03'), done('2026-03-04')] })];
    expect(computeStudentReview(homework, [], 'alva', 2026).lateButDone).toBe(1);
  });

  it('gives a newcomer badge when little has been ticked off', () => {
    const r = computeStudentReview([hw({ tasks: [done('2026-03-02')] })], [], 'alva', 2026);
    expect(r.archetype).toBe('nystartaren');
  });

  it('calls an afternoon, same-day worker Sprintern and an evening worker Kvällsugglan', () => {
    const days = ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-09'];
    const afternoon = computeStudentReview([hw({ tasks: days.map((d) => done(d, 16)) })], [], 'alva', 2026);
    expect(afternoon.archetype).toBe('sprintern');
    expect(afternoon.timeOfDay).toBe('afternoon');
    const evening = computeStudentReview([hw({ tasks: days.map((d) => done(d, 20)) })], [], 'alva', 2026);
    expect(evening.archetype).toBe('kvallsugglan');
  });

  it('calls someone who spreads out study before tests Strategen', () => {
    const test = (days: string[]) => hw({ homework_type: 'forhor', completed: true, tasks: days.map((d) => done(d, 20)) });
    const homework = [
      test(['2026-03-02', '2026-03-03', '2026-03-04']),
      test(['2026-04-06', '2026-04-07', '2026-04-08']),
    ];
    expect(computeStudentReview(homework, [], 'alva', 2026).archetype).toBe('strategen');
  });
});

describe('parent review', () => {
  const kids = [
    { id: 'alva', name: 'Alva' },
    { id: 'melker', name: 'Melker' },
  ];

  it('sums the family and finds the week with most homework due', () => {
    const homework = [
      hw({ due_date: '2026-10-19', created_at: '2026-10-10T08:00:00Z', tasks: [done('2026-10-15')] }),
      hw({ due_date: '2026-10-21', created_at: '2026-10-20T08:00:00Z', homework_type: 'forhor' }),
      hw({ due_date: '2026-10-23', child_id: 'melker', created_at: '2026-10-22T08:00:00Z', tasks: [done('2026-10-22'), open('2026-10-23')] }),
      hw({ due_date: '2026-03-10', created_at: '2026-03-09T08:00:00Z' }),
      hw({ due_date: '2027-01-12', created_at: '2026-12-20T08:00:00Z' }), // next year: not counted
    ];
    const r = computeParentReview(homework, [], kids, 0, 2026);
    expect(r.homeworkPlanned).toBe(4);
    expect(r.testsPlanned).toBe(1);
    expect(r.plannedAhead).toBe(1);
    expect(r.completedTasks).toBe(2);
    expect(r.perChild).toEqual([
      { childId: 'alva', name: 'Alva', completed: 1 },
      { childId: 'melker', name: 'Melker', completed: 1 },
    ]);
    expect(r.toughestWeek).toEqual({ week: 43, count: 3 });
    expect(r.archetype).toBe('stottepelaren');
  });

  it('picks the parent badge from nudges and planning ahead', () => {
    const early = [1, 2, 3].map(() => hw({ due_date: '2026-03-10', created_at: '2026-03-01T08:00:00Z' }));
    expect(computeParentReview(early, [], kids, 0, 2026).archetype).toBe('logistikmastaren');
    expect(computeParentReview(early, [], kids, 5, 2026).archetype).toBe('hejaklacken');
    expect(computeParentReview(early.slice(0, 2), [], kids, 9, 2026).archetype).toBe('nystartaren');
  });
});
