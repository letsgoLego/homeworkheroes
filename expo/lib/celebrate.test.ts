import { describe, expect, it } from "bun:test";

import { sessionCelebration } from "./celebrate";

describe("sessionCelebration", () => {
  const sessions = [
    { id: "a", homeworkId: "h1", completed: true },
    { id: "b", homeworkId: "h1", completed: false },
    { id: "c", homeworkId: "h2", completed: false },
    { id: "d", homeworkId: "h2", completed: false },
  ];

  it("gives the big celebration when the last session of a homework is finished", () => {
    expect(sessionCelebration("b", "h1", sessions)).toBe("big");
  });

  it("gives ordinary confetti while the homework has sessions left", () => {
    expect(sessionCelebration("c", "h2", sessions)).toBe("task");
  });

  it("gives ordinary confetti for a session without a homework", () => {
    expect(sessionCelebration("x", null, sessions)).toBe("task");
  });
});
