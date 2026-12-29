/**
 * The app's celebrations, the same three as on the web:
 * - "task": confetti from the lower middle, for a finished study session or something added.
 * - "stars": a star firework from three points, for a finished extra task.
 * - "big": confetti fireworks across the screen, for a finished homework or a perfect day.
 */
export type CelebrationKind = "task" | "stars" | "big";

type Listener = (kind: CelebrationKind | null) => void;
const listeners = new Set<Listener>();

export function onCelebrate(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Plays a celebration over the whole app. `afterMs` lets a closing sheet get out of the way first. */
export function celebrate(kind: CelebrationKind, afterMs = 0) {
  const fire = () => listeners.forEach((l) => l(kind));
  if (afterMs > 0) setTimeout(fire, afterMs);
  else fire();
}

/** Ends what is playing, when a screen brings a celebration of its own. */
export function clearCelebration() {
  listeners.forEach((l) => l(null));
}

/** How long to wait when the celebration follows a sheet that is closing. */
export const AFTER_SHEET = 350;

/** Which celebration a just-finished study session earns: the big one when it was the homework's last. */
export function sessionCelebration(
  finishedId: string,
  homeworkId: string | null | undefined,
  sessions: readonly { id: string; homeworkId?: string | null; completed: boolean }[],
): CelebrationKind {
  if (!homeworkId) return "task";
  const siblings = sessions.filter((s) => s.homeworkId === homeworkId);
  if (siblings.length < 2) return siblings.length === 1 ? "big" : "task";
  return siblings.every((s) => s.id === finishedId || s.completed) ? "big" : "task";
}
