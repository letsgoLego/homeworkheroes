import { z } from "zod/v4";

export const ChildSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  color: z.string(),
  hasAccount: z.boolean(),
});

export const StudyTaskSchema = z.object({
  id: z.uuid(),
  homeworkId: z.uuid(),
  homeworkTitle: z.string(),
  subject: z.string(),
  homeworkType: z.string(),
  dueDate: z.string(),
  childId: z.uuid(),
  childName: z.string(),
  childColor: z.string(),
  title: z.string(),
  taskDate: z.string(),
  snoozedUntil: z.string().nullable(),
  completed: z.boolean(),
});

export const HomeworkSchema = z.object({
  id: z.uuid(),
  childId: z.uuid(),
  title: z.string(),
  subject: z.string(),
  homeworkType: z.string(),
  description: z.string().nullable(),
  dueDate: z.string(),
  completed: z.boolean(),
  bringToSchool: z.array(z.string()),
});

export const ActivitySchema = z.object({
  id: z.uuid(),
  childId: z.uuid(),
  title: z.string(),
  emoji: z.string().nullable(),
  startTime: z.string().nullable(),
  endTime: z.string().nullable(),
  weekdays: z.array(z.number()),
  specificDate: z.string().nullable(),
  packItems: z.array(z.string()),
});

export const PackItemSchema = z.object({
  id: z.string(),
  childId: z.uuid(),
  childName: z.string(),
  label: z.string(),
  source: z.enum(["homework", "activity", "recurring"]),
});

export const MeOutputSchema = z.object({
  userId: z.uuid(),
  role: z.enum(["parent", "child", "admin"]),
  familyId: z.uuid().nullable(),
  familyName: z.string().nullable(),
  inviteCode: z.string().nullable(),
  isPremium: z.boolean(),
  children: z.array(ChildSchema),
  links: z.object({
    siteUrl: z.string(),
    privacyUrl: z.string(),
    termsUrl: z.string(),
  }),
});
// Same values the web app stores, so homework made on the phone reads right everywhere.
export const HOMEWORK_TYPES = ["inlamning", "forhor"] as const;
export const HOMEWORK_SUBJECTS = ["math", "science", "language", "history", "art", "music", "english", "other"] as const;

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const StudyPlanItemSchema = z.object({ title: z.string().trim().min(1).max(160), date: IsoDate });

/** The homework card the Pluggcoach fills in turn by turn. */
export const CoachCardSchema = z.object({
  title: z.string().nullable(),
  subject: z.string().nullable(),
  homeworkType: z.string().nullable(),
  dueDate: z.string().nullable(),
  description: z.string().nullable(),
  bringItems: z.array(z.string()),
  studyPlan: z.array(z.object({ title: z.string(), date: z.string() })),
  question: z.string().nullable(),
  quickReplies: z.array(z.string()),
  ready: z.boolean(),
});

export const ExtraTaskSchema = z.object({
  id: z.uuid(),
  childId: z.uuid(),
  childName: z.string(),
  title: z.string(),
  taskDate: z.string(),
  completed: z.boolean(),
});

export const RecurringPackItemSchema = z.object({
  id: z.uuid(),
  childId: z.uuid(),
  itemName: z.string(),
  /** 0 = Sunday … 6 = Saturday. */
  weekdays: z.array(z.number()),
});

export const IsoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const Weekdays = z.array(z.int().min(0).max(6)).max(7);
