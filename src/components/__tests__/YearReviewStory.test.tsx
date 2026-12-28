import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen as globalScreen, within, waitFor } from '@testing-library/react';
import { YearReviewStory } from '../YearReviewStory';
import type { ParentReview, StudentReview } from '@/lib/yearReview';

vi.mock('html-to-image', () => ({ toBlob: vi.fn(async () => new Blob(['image'], { type: 'image/png' })) }));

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
    const screen = within(globalScreen.getByTestId('year-review-view'));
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
    const screen = within(globalScreen.getByTestId('year-review-view'));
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
    const screen = within(globalScreen.getByTestId('year-review-view'));
    fireEvent.click(screen.getByRole('button', { name: 'Nästa' }));
    expect(await screen.findByText('Här kommer dina rekord att synas')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Dela' })).not.toBeInTheDocument();
  });

  it('shares a prepared image directly from the tap for messages and social apps', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    render(<YearReviewStory {...base} edition="parent" name="Alva" parent={parent} />);
    const screen = within(globalScreen.getByTestId('year-review-view'));
    fireEvent.click(screen.getByRole('button', { name: 'Visa mitt delningskort' }));
    const button = await screen.findByRole('button', { name: /^Dela$/ });
    expect(button).toBeEnabled();
    fireEvent.click(button);
    // Called synchronously: no image generation after the tap.
    expect(share).toHaveBeenCalledTimes(1);
    const payload = share.mock.calls[0]![0];
    expect(payload.files[0].name).toBe('arsaterblick-2026.png');
    expect(payload.files[0].size).toBeGreaterThan(0);
    expect(payload.text).toContain('Vårt läxår 2026');
    expect(payload.text).not.toContain('Alva');
  });

  it('saves an image when file sharing is unavailable', async () => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false });
    const create = vi.fn((_blob: Blob) => 'blob:recap');
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: create });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<YearReviewStory {...base} edition="student" name="Alva" student={student} />);
    const screen = within(globalScreen.getByTestId('year-review-view'));
    fireEvent.click(screen.getByRole('button', { name: 'Visa mitt delningskort' }));
    fireEvent.click(await screen.findByRole('button', { name: /^Dela$/ }));
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0]![0]).toBeInstanceOf(File);
    click.mockRestore();
  });

});
