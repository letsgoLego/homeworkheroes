import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { YearReviewStory } from '../YearReviewStory';
import type { ParentReview, StudentReview } from '@/lib/yearReview';

vi.mock('@/lib/confetti', () => ({ celebrateStars: vi.fn(), haptic: vi.fn() }));

const student: StudentReview = {
  completedTasks: 84,
  homeworkDone: 20,
  testsDone: 6,
  topSubject: { subject: 'math', count: 38 },
  longestStreak: 14,
  perfectDays: 40,
  bestWeekday: 1,
  timeOfDay: 'afternoon',
  lateButDone: 9,
  archetype: 'sprintern',
};

const parent: ParentReview = {
  homeworkPlanned: 59,
  testsPlanned: 14,
  plannedAhead: 30,
  completedTasks: 300,
  perChild: [
    { childId: 'a', name: 'Alva', completed: 180 },
    { childId: 'm', name: 'Melker', completed: 120 },
  ],
  toughestWeek: { week: 43, count: 9 },
  nudgesSent: 12,
  archetype: 'hejaklacken',
};

const base = { open: true, onClose: () => {}, year: 2026, loading: false };

describe('YearReviewStory', () => {
  it('walks the student through their year and ends on a shareable card', async () => {
    render(<YearReviewStory {...base} edition="student" name="Alva" student={student} />);
    expect(await screen.findByText('Alva, så gick ditt år')).toBeInTheDocument();

    const next = screen.getByRole('button', { name: 'Nästa' });
    fireEvent.click(next);
    expect(await screen.findByText('84 uppgifter')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByText('Matte')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByText('14 dagar i rad')).toBeInTheDocument();
    expect(screen.getByText('Flest bockar på tisdagar')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByText('9 uppgifter blev klara lite senare än planerat')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByText('Sprintern')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByRole('button', { name: 'Dela' })).toBeInTheDocument();
    expect(await screen.findByText('Alva · 2026')).toBeInTheDocument();
  });

  it('shows the parent edition with the family numbers', async () => {
    render(<YearReviewStory {...base} edition="parent" name="Alva" parent={parent} />);
    const next = screen.getByRole('button', { name: 'Nästa' });
    fireEvent.click(next);
    expect(await screen.findByText('59 läxor och prov inlagda')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByText('Alva: 180')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByText('Vecka 43')).toBeInTheDocument();
    fireEvent.click(next);
    expect(await screen.findByText('Hejaklacken')).toBeInTheDocument();
    expect(screen.getByText('12 pepp skickade')).toBeInTheDocument();
  });

  it('gives a child with nothing ticked off a short, kind version without a share card', async () => {
    render(
      <YearReviewStory {...base} edition="student" name="Melker" student={{ ...student, completedTasks: 0, topSubject: null, perfectDays: 0 }} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Nästa' }));
    expect(await screen.findByText('Här kommer dina rekord att synas')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Dela' })).not.toBeInTheDocument();
  });
});
