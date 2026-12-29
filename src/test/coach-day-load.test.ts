import { describe, expect, it } from 'vitest';
import { buildDayLoad, type DayLoadActivity } from '@/lib/coach-day-load';

const football: DayLoadActivity = {
  title: 'Fotboll', emoji: '⚽', startTime: '17:00:00', weekdays: [2], specificDate: null, endDate: null, excludedDates: [],
};

describe('buildDayLoad', () => {
  // 2026-10-19 is a Monday.
  it('lists a day with tasks and an activity the way the coach reads it', () => {
    const load = buildDayLoad('2026-10-19', 7, [{ date: '2026-10-20' }, { date: '2026-10-20' }], [football]);
    expect(load).toEqual([{ date: '2026-10-20', summary: '2 uppgifter + ⚽ Fotboll 17:00' }]);
  });

  it('leaves free days out', () => {
    expect(buildDayLoad('2026-10-19', 7, [], [])).toEqual([]);
  });

  it('counts a recurring Sunday activity', () => {
    const load = buildDayLoad('2026-10-19', 7, [], [{ ...football, weekdays: [0] }]);
    expect(load.map((d) => d.date)).toEqual(['2026-10-25']);
  });

  it('skips an ended series and a skipped date', () => {
    expect(buildDayLoad('2026-10-19', 7, [], [{ ...football, endDate: '2026-10-19' }])).toEqual([]);
    expect(buildDayLoad('2026-10-19', 7, [], [{ ...football, excludedDates: ['2026-10-20'] }])).toEqual([]);
  });
});
