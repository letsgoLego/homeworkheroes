// The values homework is stored with, and the words people see for them.
// Same vocabulary as the web app, so a homework reads the same on both.

export type HomeworkType = "inlamning" | "forhor";
export type SubjectKey = "math" | "science" | "language" | "history" | "art" | "music" | "english" | "other";

export const HOMEWORK_TYPE_OPTIONS: { key: HomeworkType; label: string }[] = [
  { key: "inlamning", label: "Läxa" },
  { key: "forhor", label: "Prov / förhör" },
];

export const SUBJECT_OPTIONS: { key: SubjectKey; label: string }[] = [
  { key: "math", label: "Matte" },
  { key: "language", label: "Svenska" },
  { key: "english", label: "Engelska" },
  { key: "science", label: "NO" },
  { key: "history", label: "SO" },
  { key: "art", label: "Bild" },
  { key: "music", label: "Musik" },
  { key: "other", label: "Övrigt" },
];

export function subjectLabel(subject: string): string {
  return SUBJECT_OPTIONS.find((s) => s.key === subject)?.label ?? subject;
}

export function isSubjectKey(value: string | null | undefined): value is SubjectKey {
  return SUBJECT_OPTIONS.some((s) => s.key === value);
}

export function isExam(homeworkType: string): boolean {
  return homeworkType === "forhor";
}

export function typeLabel(homeworkType: string): string {
  return isExam(homeworkType) ? "Prov" : "Läxa";
}
