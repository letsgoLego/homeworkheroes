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