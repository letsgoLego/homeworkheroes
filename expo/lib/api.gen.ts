// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface AskPluggcoachInput {
  childId: string;
  today: string;
  /**
   * @minItems 1
   * @maxItems 12
   */
  messages: {
    role: "user" | "assistant";
    text: string;
    image?: string;
  }[];
  current?: {
    title: string | null;
    subject: string | null;
    homeworkType: string | null;
    dueDate: string | null;
    description: string | null;
    bringItems: string[];
    studyPlan: {
      title: string;
      date: string;
    }[];
    question: string | null;
    quickReplies: string[];
    ready: boolean;
  } | null;
}
export interface AskPluggcoachOutput {
  card: {
    title: string | null;
    subject: string | null;
    homeworkType: string | null;
    dueDate: string | null;
    description: string | null;
    bringItems: string[];
    studyPlan: {
      title: string;
      date: string;
    }[];
    question: string | null;
    quickReplies: string[];
    ready: boolean;
  };
}
export function askPluggcoach(input: AskPluggcoachInput): Promise<AskPluggcoachOutput> {
  return api.post<AskPluggcoachOutput>(`/api/public/coach`, input);
}

export interface ChangeHolidayInput {
  childId: string;
  today: string;
  addGoal?: {
    name: string;
    emoji: string;
    type: "count_per_day" | "minutes_per_day" | "checkbox_per_day" | "total_for_holiday";
    dailyTarget?: number | null;
    totalTarget?: number | null;
  };
  updateGoal?: {
    goalId: string;
    name?: string;
    emoji?: string;
    dailyTarget?: number | null;
    totalTarget?: number | null;
  };
  removeGoalId?: string;
  setEntry?: {
    goalId: string;
    date: string;
    value: number;
  };
}
export interface ChangeHolidayOutput {
  childId: string;
  active: boolean;
  endsAt: string | null;
  xp: number;
  level: number;
  title: string;
  xpInLevel: number;
  xpToNext: number;
  perfectDays: string[];
  perfectToday: boolean;
  goals: {
    id: string;
    name: string;
    emoji: string;
    type: "count_per_day" | "minutes_per_day" | "checkbox_per_day" | "total_for_holiday" | "__unknown__";
    dailyTarget: number | null;
    totalTarget: number | null;
    color: string;
    today: number;
    streak: number;
    total: number;
    last7: {
      date: string;
      value: number;
      hit: boolean;
    }[];
  }[];
}
export function changeHoliday(input: ChangeHolidayInput): Promise<ChangeHolidayOutput> {
  return api.post<ChangeHolidayOutput>(`/api/public/holiday`, input).then((data) => _knownEnums(data, {"props":{"goals":{"items":{"props":{"type":{"enum":["count_per_day","minutes_per_day","checkbox_per_day","total_for_holiday"]}}}}}}) as ChangeHolidayOutput);
}

export interface CreateActivityInput {
  childId: string;
  title: string;
  emoji?: string;
  /**
   * @maxItems 7
   */
  weekdays?: number[];
  specificDate?: string;
  startTime?: string;
  endTime?: string;
  /**
   * @maxItems 20
   */
  packItems?: string[];
}
export interface CreateActivityOutput {
  id: string;
  childId: string;
  title: string;
  emoji: string | null;
  startTime: string | null;
  endTime: string | null;
  weekdays: number[];
  specificDate: string | null;
  packItems: string[];
}
export function createActivity(input: CreateActivityInput): Promise<CreateActivityOutput> {
  return api.post<CreateActivityOutput>(`/api/public/activities`, input);
}

export interface CreateChildInput {
  name: string;
  color?: string;
}
export interface CreateChildOutput {
  id: string;
  name: string;
  color: string;
  hasAccount: boolean;
}
export function createChild(input: CreateChildInput): Promise<CreateChildOutput> {
  return api.post<CreateChildOutput>(`/api/public/family`, input);
}

export interface CreateChildAccountInput {
  childId: string;
  username: string;
  password: string;
}
export interface CreateChildAccountOutput {
  created: boolean;
}
export function createChildAccount(input: CreateChildAccountInput): Promise<CreateChildAccountOutput> {
  return api.post<CreateChildAccountOutput>(`/api/public/child-accounts`, input);
}

export interface CreateChildLoginLinkInput {
  childId: string;
}
export interface CreateChildLoginLinkOutput {
  url: string;
  childName: string;
}
export function createChildLoginLink(input: CreateChildLoginLinkInput): Promise<CreateChildLoginLinkOutput> {
  return api.post<CreateChildLoginLinkOutput>(`/api/public/child-login-links`, input);
}

export interface CreateExtraTaskInput {
  childId: string;
  title: string;
  taskDate: string;
}
export interface CreateExtraTaskOutput {
  id: string;
  childId: string;
  childName: string;
  title: string;
  taskDate: string;
  completed: boolean;
}
export function createExtraTask(input: CreateExtraTaskInput): Promise<CreateExtraTaskOutput> {
  return api.post<CreateExtraTaskOutput>(`/api/public/extras`, input);
}

export interface CreateFamilyInput {
  name: string;
}
export interface CreateFamilyOutput {
  familyId: string;
}
export function createFamily(input: CreateFamilyInput): Promise<CreateFamilyOutput> {
  return api.post<CreateFamilyOutput>(`/api/public/family-setup`, input);
}

export interface CreateHomeworkInput {
  childId: string;
  title: string;
  subject: "math" | "science" | "language" | "history" | "art" | "music" | "english" | "other";
  homeworkType?: "inlamning" | "forhor";
  description?: string;
  dueDate: string;
  /**
   * @minItems 1
   * @maxItems 10
   */
  studyDates: string[];
  /**
   * @maxItems 10
   */
  studyPlan?: {
    title: string;
    date: string;
  }[];
  /**
   * @maxItems 20
   */
  bringToSchool?: string[];
  recurrence?: {
    /**
     * @minItems 1
     * @maxItems 7
     */
    weekdays: number[];
    weeks: number;
    startDate: string;
  };
}
export interface CreateHomeworkOutput {
  id: string;
  childId: string;
  title: string;
  subject: string;
  homeworkType: string;
  description: string | null;
  dueDate: string;
  completed: boolean;
  bringToSchool: string[];
}
export function createHomework(input: CreateHomeworkInput): Promise<CreateHomeworkOutput> {
  return api.post<CreateHomeworkOutput>(`/api/public/homeworks`, input);
}

export interface CreateRecurringPackItemInput {
  childId: string;
  itemName: string;
  /**
   * @minItems 1
   * @maxItems 7
   */
  weekdays: number[];
}
export interface CreateRecurringPackItemOutput {
  id: string;
  childId: string;
  itemName: string;
  weekdays: number[];
}
export function createRecurringPackItem(input: CreateRecurringPackItemInput): Promise<CreateRecurringPackItemOutput> {
  return api.post<CreateRecurringPackItemOutput>(`/api/public/pack-items`, input);
}

export interface CreateStudyTaskInput {
  homeworkId: string;
  title: string;
  taskDate: string;
}
export interface CreateStudyTaskOutput {
  id: string;
  title: string;
  taskDate: string;
  snoozedUntil: string | null;
  completed: boolean;
}
export function createStudyTask(input: CreateStudyTaskInput): Promise<CreateStudyTaskOutput> {
  return api.post<CreateStudyTaskOutput>(`/api/public/tasks`, input);
}

export interface DeleteActivityInput {
  id: string;
}
export interface DeleteActivityOutput {
  deleted: boolean;
}
export function deleteActivity(input: DeleteActivityInput): Promise<DeleteActivityOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteActivityOutput>(`/api/public/activities/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteExtraTaskInput {
  id: string;
}
export interface DeleteExtraTaskOutput {
  deleted: boolean;
}
export function deleteExtraTask(input: DeleteExtraTaskInput): Promise<DeleteExtraTaskOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteExtraTaskOutput>(`/api/public/extras/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteHomeworkInput {
  id: string;
}
export interface DeleteHomeworkOutput {
  deleted: boolean;
}
export function deleteHomework(input: DeleteHomeworkInput): Promise<DeleteHomeworkOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteHomeworkOutput>(`/api/public/homeworks/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteMyAccountOutput {
  deleted: boolean;
}
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/account`);
}

export interface DeleteRecurringPackItemInput {
  id: string;
}
export interface DeleteRecurringPackItemOutput {
  deleted: boolean;
}
export function deleteRecurringPackItem(input: DeleteRecurringPackItemInput): Promise<DeleteRecurringPackItemOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteRecurringPackItemOutput>(`/api/public/pack-items/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteStudyTaskInput {
  id: string;
}
export interface DeleteStudyTaskOutput {
  deleted: boolean;
}
export function deleteStudyTask(input: DeleteStudyTaskInput): Promise<DeleteStudyTaskOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteStudyTaskOutput>(`/api/public/tasks/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetActivityInput {
  id: string;
}
export interface GetActivityOutput {
  id: string;
  childId: string;
  title: string;
  emoji: string | null;
  startTime: string | null;
  endTime: string | null;
  weekdays: number[];
  specificDate: string | null;
  packItems: string[];
  endDate: string | null;
  skippedDates: string[];
}
export function getActivity(input: GetActivityInput): Promise<GetActivityOutput> {
  const { id, ...rest } = input;
  return api.get<GetActivityOutput>(`/api/public/activities/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetAppLinksOutput {
  siteUrl: string;
  resetPasswordUrl: string;
  privacyUrl: string;
  termsUrl: string;
}
export function getAppLinks(): Promise<GetAppLinksOutput> {
  return api.get<GetAppLinksOutput>(`/api/public/links`);
}

export interface GetHolidayInput {
  childId: string;
  today: string;
}
export interface GetHolidayOutput {
  childId: string;
  active: boolean;
  endsAt: string | null;
  xp: number;
  level: number;
  title: string;
  xpInLevel: number;
  xpToNext: number;
  perfectDays: string[];
  perfectToday: boolean;
  goals: {
    id: string;
    name: string;
    emoji: string;
    type: "count_per_day" | "minutes_per_day" | "checkbox_per_day" | "total_for_holiday" | "__unknown__";
    dailyTarget: number | null;
    totalTarget: number | null;
    color: string;
    today: number;
    streak: number;
    total: number;
    last7: {
      date: string;
      value: number;
      hit: boolean;
    }[];
  }[];
}
export function getHoliday(input: GetHolidayInput): Promise<GetHolidayOutput> {
  return api.get<GetHolidayOutput>(`/api/public/holiday` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"goals":{"items":{"props":{"type":{"enum":["count_per_day","minutes_per_day","checkbox_per_day","total_for_holiday"]}}}}}}) as GetHolidayOutput);
}

export interface GetHomeworkInput {
  id: string;
}
export interface GetHomeworkOutput {
  homework: {
    id: string;
    childId: string;
    title: string;
    subject: string;
    homeworkType: string;
    description: string | null;
    dueDate: string;
    completed: boolean;
    bringToSchool: string[];
  };
  tasks: {
    id: string;
    title: string;
    taskDate: string;
    snoozedUntil: string | null;
    completed: boolean;
  }[];
}
export function getHomework(input: GetHomeworkInput): Promise<GetHomeworkOutput> {
  const { id, ...rest } = input;
  return api.get<GetHomeworkOutput>(`/api/public/homeworks/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetInsightsInput {
  today: string;
  days?: 30 | 60 | 90;
  childId?: string;
  weekOffset?: number;
}
export interface GetInsightsOutput {
  totalPlanned: number;
  totalDone: number;
  overallRate: number;
  byWeekday: {
    wd: number;
    planned: number;
    done: number;
  }[];
  bestWeekday: {
    wd: number;
    rate: number;
  } | null;
  worstWeekday: {
    wd: number;
    rate: number;
  } | null;
  bestHour: {
    hour: number;
    count: number;
  } | null;
  subjects: {
    subject: string;
    planned: number;
    done: number;
    snoozed: number;
  }[];
  topSnoozed: {
    subject: string;
    count: number;
  }[];
  topOverdue: {
    subject: string;
    count: number;
  }[];
  weekStart: string;
  weekEnd: string;
  week: {
    id: string;
    title: string;
    subject: string;
    homeworkType: string;
    dueDate: string;
    total: number;
    done: number;
    status: "done" | "ontrack" | "behind" | "open" | "__unknown__";
  }[];
}
export function getInsights(input: GetInsightsInput): Promise<GetInsightsOutput> {
  return api.get<GetInsightsOutput>(`/api/public/insights` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"week":{"items":{"props":{"status":{"enum":["done","ontrack","behind","open"]}}}}}}) as GetInsightsOutput);
}

export interface GetMeOutput {
  userId: string;
  role: "parent" | "child" | "admin" | "__unknown__";
  familyId: string | null;
  familyName: string | null;
  inviteCode: string | null;
  isPremium: boolean;
  children: {
    id: string;
    name: string;
    color: string;
    hasAccount: boolean;
  }[];
  links: {
    siteUrl: string;
    privacyUrl: string;
    termsUrl: string;
  };
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`).then((data) => _knownEnums(data, {"props":{"role":{"enum":["parent","child","admin"]}}}) as GetMeOutput);
}

export interface GetNudgesRemainingInput {
  childId: string;
}
export interface GetNudgesRemainingOutput {
  remaining: number;
}
export function getNudgesRemaining(input: GetNudgesRemainingInput): Promise<GetNudgesRemainingOutput> {
  return api.get<GetNudgesRemainingOutput>(`/api/public/nudges` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetProgressInput {
  today: string;
}
export interface GetProgressOutput {
  children: {
    childId: string;
    name: string;
    color: string;
    totalCompleted: number;
    level: number;
    title: string;
    xp: number;
    xpToNext: number;
    currentStreak: number;
    streakBeforeToday: number;
    longestStreak: number;
    weekCompleted: number;
    weekTotal: number;
    perfectToday: boolean;
    weekDays: {
      date: string;
      planned: number;
      completed: number;
      perfect: boolean;
    }[];
    message: string;
  }[];
}
export function getProgress(input: GetProgressInput): Promise<GetProgressOutput> {
  return api.get<GetProgressOutput>(`/api/public/progress` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetTodayInput {
  date?: string;
}
export interface GetTodayOutput {
  date: string;
  tasks: {
    id: string;
    homeworkId: string;
    homeworkTitle: string;
    subject: string;
    homeworkType: string;
    dueDate: string;
    childId: string;
    childName: string;
    childColor: string;
    title: string;
    taskDate: string;
    snoozedUntil: string | null;
    completed: boolean;
  }[];
  overdueTasks: {
    id: string;
    homeworkId: string;
    homeworkTitle: string;
    subject: string;
    homeworkType: string;
    dueDate: string;
    childId: string;
    childName: string;
    childColor: string;
    title: string;
    taskDate: string;
    snoozedUntil: string | null;
    completed: boolean;
  }[];
  upcomingHomeworks: {
    id: string;
    childId: string;
    title: string;
    subject: string;
    homeworkType: string;
    description: string | null;
    dueDate: string;
    completed: boolean;
    bringToSchool: string[];
  }[];
  activities: {
    id: string;
    childId: string;
    title: string;
    emoji: string | null;
    startTime: string | null;
    endTime: string | null;
    weekdays: number[];
    specificDate: string | null;
    packItems: string[];
  }[];
  packItems: {
    id: string;
    childId: string;
    childName: string;
    label: string;
    source: "homework" | "activity" | "recurring" | "__unknown__";
  }[];
  extraTasks: {
    id: string;
    childId: string;
    childName: string;
    title: string;
    taskDate: string;
    completed: boolean;
  }[];
}
export function getToday(input: GetTodayInput = {}): Promise<GetTodayOutput> {
  return api.get<GetTodayOutput>(`/api/public/today` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"packItems":{"items":{"props":{"source":{"enum":["homework","activity","recurring"]}}}}}}) as GetTodayOutput);
}

export interface GetWeatherInput {
  date: string;
  latitude?: number;
  longitude?: number;
}
export interface GetWeatherOutput {
  temperature: number;
  icon: string;
  tip: string;
}
export function getWeather(input: GetWeatherInput): Promise<GetWeatherOutput> {
  return api.get<GetWeatherOutput>(`/api/public/weather` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetWeekInput {
  startDate: string;
}
export interface GetWeekOutput {
  startDate: string;
  endDate: string;
  tasks: {
    id: string;
    homeworkId: string;
    homeworkTitle: string;
    subject: string;
    homeworkType: string;
    dueDate: string;
    childId: string;
    childName: string;
    childColor: string;
    title: string;
    taskDate: string;
    snoozedUntil: string | null;
    completed: boolean;
  }[];
  homeworks: {
    id: string;
    childId: string;
    title: string;
    subject: string;
    homeworkType: string;
    description: string | null;
    dueDate: string;
    completed: boolean;
    bringToSchool: string[];
  }[];
}
export function getWeek(input: GetWeekInput): Promise<GetWeekOutput> {
  return api.get<GetWeekOutput>(`/api/public/week` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetYearReviewInput {
  today: string;
}
export interface GetYearReviewOutput {
  inSeason: boolean;
  year: number;
  students: {
    childId: string;
    name: string;
    slides: {
      key: string;
      tone: "teal" | "coral" | "sun" | "violet" | "green" | "__unknown__";
      emoji: string;
      kicker: string;
      title: string;
      body: string | null;
      chips: string[];
    }[];
  }[];
  parent:
    | {
        key: string;
        tone: "teal" | "coral" | "sun" | "violet" | "green" | "__unknown__";
        emoji: string;
        kicker: string;
        title: string;
        body: string | null;
        chips: string[];
      }[]
    | null;
}
export function getYearReview(input: GetYearReviewInput): Promise<GetYearReviewOutput> {
  return api.get<GetYearReviewOutput>(`/api/public/year-review` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"students":{"items":{"props":{"slides":{"items":{"props":{"tone":{"enum":["teal","coral","sun","violet","green"]}}}}}}},"parent":{"anyOf":{"array":{"items":{"props":{"tone":{"enum":["teal","coral","sun","violet","green"]}}}}}}}}) as GetYearReviewOutput);
}

export interface JoinFamilyInput {
  code: string;
}
export interface JoinFamilyOutput {
  familyId: string;
  familyName: string;
}
export function joinFamily(input: JoinFamilyInput): Promise<JoinFamilyOutput> {
  return api.put<JoinFamilyOutput>(`/api/public/family-setup`, input);
}

export interface ListFamilyMembersOutput {
  members: {
    userId: string;
    email: string;
    role: "parent" | "child" | "admin" | "__unknown__";
    blocked: boolean;
    childId: string | null;
    childName: string | null;
    usernameAccount: boolean;
    isMe: boolean;
  }[];
}
export function listFamilyMembers(): Promise<ListFamilyMembersOutput> {
  return api.get<ListFamilyMembersOutput>(`/api/public/family-members`).then((data) => _knownEnums(data, {"props":{"members":{"items":{"props":{"role":{"enum":["parent","child","admin"]}}}}}}) as ListFamilyMembersOutput);
}

export interface ListHomeworksOutput {
  homeworks: {
    id: string;
    childId: string;
    title: string;
    subject: string;
    homeworkType: string;
    description: string | null;
    dueDate: string;
    completed: boolean;
    bringToSchool: string[];
  }[];
}
export function listHomeworks(): Promise<ListHomeworksOutput> {
  return api.get<ListHomeworksOutput>(`/api/public/homeworks`);
}

export interface ListInboxOutput {
  items: {
    id: string;
    childId: string;
    childName: string;
    title: string;
    subject: string;
    homeworkType: string;
    description: string | null;
    dueDate: string;
    items: string[];
  }[];
}
export function listInbox(): Promise<ListInboxOutput> {
  return api.get<ListInboxOutput>(`/api/public/inbox`);
}

export interface ListRecurringPackItemsOutput {
  items: {
    id: string;
    childId: string;
    itemName: string;
    weekdays: number[];
  }[];
}
export function listRecurringPackItems(): Promise<ListRecurringPackItemsOutput> {
  return api.get<ListRecurringPackItemsOutput>(`/api/public/pack-items`);
}

export interface PlanInboxHomeworkInput {
  id: string;
  /**
   * @minItems 1
   * @maxItems 15
   */
  assignments: {
    title: string;
    date: string;
  }[];
}
export interface PlanInboxHomeworkOutput {
  planned: boolean;
}
export function planInboxHomework(input: PlanInboxHomeworkInput): Promise<PlanInboxHomeworkOutput> {
  const { id, ...rest } = input;
  return api.put<PlanInboxHomeworkOutput>(`/api/public/inbox/${encodeURIComponent(String(id))}`, rest);
}

export interface RemoveFamilyMemberInput {
  userId: string;
}
export interface RemoveFamilyMemberOutput {
  removed: boolean;
}
export function removeFamilyMember(input: RemoveFamilyMemberInput): Promise<RemoveFamilyMemberOutput> {
  return api.post<RemoveFamilyMemberOutput>(`/api/public/family-members`, input);
}

export interface ResetChildPasswordInput {
  childId?: string;
  targetUserId?: string;
  password: string;
}
export interface ResetChildPasswordOutput {
  reset: boolean;
}
export function resetChildPassword(input: ResetChildPasswordInput): Promise<ResetChildPasswordOutput> {
  return api.put<ResetChildPasswordOutput>(`/api/public/child-accounts`, input);
}

export interface SendHelpQuestionInput {
  message: string;
}
export interface SendHelpQuestionOutput {
  sent: boolean;
}
export function sendHelpQuestion(input: SendHelpQuestionInput): Promise<SendHelpQuestionOutput> {
  return api.post<SendHelpQuestionOutput>(`/api/public/help-questions`, input);
}

export interface SendHomeworkToChildInput {
  childId: string;
  title: string;
  subject: "math" | "science" | "language" | "history" | "art" | "music" | "english" | "other";
  homeworkType?: "inlamning" | "forhor";
  description?: string;
  dueDate: string;
  /**
   * @maxItems 10
   */
  items?: string[];
}
export interface SendHomeworkToChildOutput {
  id: string;
}
export function sendHomeworkToChild(input: SendHomeworkToChildInput): Promise<SendHomeworkToChildOutput> {
  return api.post<SendHomeworkToChildOutput>(`/api/public/inbox`, input);
}

export interface SendNudgeInput {
  childId: string;
  tone: "snall" | "peppig" | "bestamd" | "custom";
  message: string;
}
export interface SendNudgeOutput {
  delivered: boolean;
}
export function sendNudge(input: SendNudgeInput): Promise<SendNudgeOutput> {
  return api.post<SendNudgeOutput>(`/api/public/nudges`, input);
}

export interface SetHolidayModeInput {
  childId: string;
  today: string;
  active: boolean;
  endsAt?: string | null;
}
export interface SetHolidayModeOutput {
  childId: string;
  active: boolean;
  endsAt: string | null;
  xp: number;
  level: number;
  title: string;
  xpInLevel: number;
  xpToNext: number;
  perfectDays: string[];
  perfectToday: boolean;
  goals: {
    id: string;
    name: string;
    emoji: string;
    type: "count_per_day" | "minutes_per_day" | "checkbox_per_day" | "total_for_holiday" | "__unknown__";
    dailyTarget: number | null;
    totalTarget: number | null;
    color: string;
    today: number;
    streak: number;
    total: number;
    last7: {
      date: string;
      value: number;
      hit: boolean;
    }[];
  }[];
}
export function setHolidayMode(input: SetHolidayModeInput): Promise<SetHolidayModeOutput> {
  return api.put<SetHolidayModeOutput>(`/api/public/holiday`, input).then((data) => _knownEnums(data, {"props":{"goals":{"items":{"props":{"type":{"enum":["count_per_day","minutes_per_day","checkbox_per_day","total_for_holiday"]}}}}}}) as SetHolidayModeOutput);
}

export interface UpdateActivityInput {
  id: string;
  title?: string;
  emoji?: string;
  /**
   * @maxItems 7
   */
  weekdays?: number[];
  specificDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  endDate?: string | null;
  /**
   * @maxItems 20
   */
  packItems?: string[];
  skipDate?: string;
  unskipDate?: string;
}
export interface UpdateActivityOutput {
  id: string;
  childId: string;
  title: string;
  emoji: string | null;
  startTime: string | null;
  endTime: string | null;
  weekdays: number[];
  specificDate: string | null;
  packItems: string[];
  endDate: string | null;
  skippedDates: string[];
}
export function updateActivity(input: UpdateActivityInput): Promise<UpdateActivityOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateActivityOutput>(`/api/public/activities/${encodeURIComponent(String(id))}`, rest);
}

export interface UpdateExtraTaskInput {
  id: string;
  completed: boolean;
}
export interface UpdateExtraTaskOutput {
  id: string;
  completed: boolean;
}
export function updateExtraTask(input: UpdateExtraTaskInput): Promise<UpdateExtraTaskOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateExtraTaskOutput>(`/api/public/extras/${encodeURIComponent(String(id))}`, rest);
}

export interface UpdateFamilyMemberInput {
  userId: string;
  role?: "parent" | "child";
  blocked?: boolean;
  childId?: string | null;
}
export interface UpdateFamilyMemberOutput {
  updated: boolean;
}
export function updateFamilyMember(input: UpdateFamilyMemberInput): Promise<UpdateFamilyMemberOutput> {
  return api.put<UpdateFamilyMemberOutput>(`/api/public/family-members`, input);
}

export interface UpdateHomeworkInput {
  id: string;
  completed?: boolean;
  title?: string;
  dueDate?: string;
  subject?: "math" | "science" | "language" | "history" | "art" | "music" | "english" | "other";
  homeworkType?: "inlamning" | "forhor";
  description?: string | null;
  /**
   * @maxItems 20
   */
  bringToSchool?: string[];
}
export interface UpdateHomeworkOutput {
  id: string;
  childId: string;
  title: string;
  subject: string;
  homeworkType: string;
  description: string | null;
  dueDate: string;
  completed: boolean;
  bringToSchool: string[];
}
export function updateHomework(input: UpdateHomeworkInput): Promise<UpdateHomeworkOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateHomeworkOutput>(`/api/public/homeworks/${encodeURIComponent(String(id))}`, rest);
}

export interface UpdateStudyTaskInput {
  id: string;
  completed?: boolean;
  snoozedUntil?: string | null;
  title?: string;
  taskDate?: string;
}
export interface UpdateStudyTaskOutput {
  id: string;
  completed: boolean;
  snoozedUntil: string | null;
  homeworkCompleted: boolean;
}
export function updateStudyTask(input: UpdateStudyTaskInput): Promise<UpdateStudyTaskOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateStudyTaskOutput>(`/api/public/tasks/${encodeURIComponent(String(id))}`, rest);
}
