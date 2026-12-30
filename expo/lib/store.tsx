import { sampleProgress } from "./sample-progress";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  ApiError,
  createActivity as apiCreateActivity,
  createChild as apiCreateChild,
  createExtraTask as apiCreateExtraTask,
  deleteExtraTask as apiDeleteExtraTask,
  updateExtraTask as apiUpdateExtraTask,
  createHomework as apiCreateHomework,
  deleteActivity as apiDeleteActivity,
  deleteHomework as apiDeleteHomework,
  getMe,
  getProgress,
  listInbox,
  type ListInboxOutput,
  type GetProgressOutput,
  getToday,
  getWeek,
  updateStudyTask,
  type GetMeOutput,
  type GetTodayOutput,
} from "./api.gen";
import { hasLists } from "./api-shape";
import { getAccessToken } from "./api-auth";
import type { HomeworkType, SubjectKey } from "./homework-labels";
import { isBackendAvailable } from "./lovable-api";
import { reminders } from "./notifications";
import { packDay, ticksFor } from "./pack-day";
import { planReminders } from "./reminder-plan";
import { useSession } from "./supabase-auth";

export type ChildItem = GetMeOutput["children"][number];
export type TaskItem = GetTodayOutput["tasks"][number];
export type HomeworkItem = GetTodayOutput["upcomingHomeworks"][number];
export type ActivityItem = GetTodayOutput["activities"][number];
export type PackItem = GetTodayOutput["packItems"][number];
export type ProgressItem = GetProgressOutput["children"][number];
export type InboxItem = ListInboxOutput["items"][number];
export type ExtraItem = GetTodayOutput["extraTasks"][number];

const STORAGE_KEY = "laxhjalp_mobile_local_v1";

export function isoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildSampleData() {
  const today = isoDate(0);
  const in2 = isoDate(2);
  const in4 = isoDate(4);
  const c1 = "11111111-1111-4111-8111-111111111111";
  const c2 = "22222222-2222-4222-8222-222222222222";
  const hw1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const hw2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const hw3 = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

  const children: ChildItem[] = [
    { id: c1, name: "Alva", color: "#159a8e", hasAccount: true },
    { id: c2, name: "Leo", color: "#e07a38", hasAccount: false },
  ];

  const homeworks: HomeworkItem[] = [
    {
      id: hw1,
      childId: c1,
      title: "Engelska glosor kapitel 4",
      subject: "english",
      homeworkType: "inlamning",
      description: "Öva glosorna högt och skriv 5 meningar.",
      dueDate: in2,
      completed: false,
      bringToSchool: ["Engelskbok", "Glosbok"],
    },
    {
      id: hw2,
      childId: c1,
      title: "Matteprov bråk & procent",
      subject: "math",
      homeworkType: "forhor",
      description: "Repetera kapitel 3, sidorna 42–55.",
      dueDate: in4,
      completed: false,
      bringToSchool: ["Miniräknare", "Linjal"],
    },
    {
      id: hw3,
      childId: c2,
      title: "Läsläxa kapitel 7",
      subject: "language",
      homeworkType: "inlamning",
      description: "Läs högt i 15 minuter med en vuxen.",
      dueDate: in2,
      completed: false,
      bringToSchool: ["Läsbok"],
    },
  ];

  const tasks: TaskItem[] = [
    {
      id: "t1111111-1111-4111-8111-111111111111",
      homeworkId: hw1,
      homeworkTitle: "Engelska glosor kapitel 4",
      subject: "english",
      homeworkType: "inlamning",
      dueDate: in2,
      childId: c1,
      childName: "Alva",
      childColor: "#159a8e",
      title: "Träna: förhör glosorna 20 min",
      taskDate: today,
      snoozedUntil: null,
      completed: true,
    },
    {
      id: "t2222222-2222-4222-8222-222222222222",
      homeworkId: hw2,
      homeworkTitle: "Matteprov bråk & procent",
      subject: "math",
      homeworkType: "forhor",
      dueDate: in4,
      childId: c1,
      childName: "Alva",
      childColor: "#159a8e",
      title: "Förstå: räkna 6 uppgifter på s. 46",
      taskDate: today,
      snoozedUntil: null,
      completed: false,
    },
    {
      id: "t3333333-3333-4333-8333-333333333333",
      homeworkId: hw3,
      homeworkTitle: "Läsläxa kapitel 7",
      subject: "language",
      homeworkType: "inlamning",
      dueDate: in2,
      childId: c2,
      childName: "Leo",
      childColor: "#e07a38",
      title: "Läs högt i 15 minuter",
      taskDate: today,
      snoozedUntil: null,
      completed: false,
    },
  ];

  const activities: ActivityItem[] = [
    {
      id: "a1111111-1111-4111-8111-111111111111",
      childId: c1,
      title: "Fotbollsträning",
      emoji: "⚽",
      startTime: "17:30",
      endTime: "18:45",
      weekdays: [1, 3],
      specificDate: today,
      packItems: ["Fotbollsskor", "Vattenflaska"],
    },
  ];

  const packItems: PackItem[] = [
    { id: "p1", childId: c1, childName: "Alva", label: "Engelskbok", source: "homework" },
    { id: "p2", childId: c1, childName: "Alva", label: "Fotbollsskor", source: "activity" },
    { id: "p3", childId: c1, childName: "Alva", label: "Vattenflaska", source: "activity" },
    { id: "p4", childId: c2, childName: "Leo", label: "Gympakläder", source: "recurring" },
  ];

  const extraTasks: ExtraItem[] = [
    { id: "e1111111-1111-4111-8111-111111111111", childId: c2, childName: "Leo", title: "Lämna lappen om friluftsdagen", taskDate: today, completed: false },
  ];

  return { children, homeworks, tasks, activities, packItems, extraTasks };
}

interface AppContextValue {
  loading: boolean;
  error: string | null;
  isSignedIn: boolean;
  isDemo: boolean;
  familyName: string;
  inviteCode: string | null;
  isPremium: boolean;
  childrenList: ChildItem[];
  selectedChildId: string | null;
  setSelectedChildId: (id: string | null) => void;
  tasks: TaskItem[];
  overdueTasks: TaskItem[];
  homeworks: HomeworkItem[];
  activities: ActivityItem[];
  /** The coming seven days, for Vecka. */
  weekTasks: TaskItem[];
  weekHomeworks: HomeworkItem[];
  /** Signed in, but the account has not created or joined a family yet. */
  needsFamily: boolean;
  /** Who is signed in; the example family is shown as a parent. */
  role: "parent" | "child" | "admin";
  /** Level, streak and this week's count per child ("Min progress" on the web). Empty until loaded. */
  progress: ProgressItem[];
  reloadProgress: () => void;
  /** Homework a parent has sent that still waits for the child to pick days. */
  inbox: InboxItem[];
  /** Small one-off tasks for today ("Extra" on the web). */
  extraTasks: ExtraItem[];
  addExtraTask: (childId: string, title: string) => Promise<void>;
  toggleExtraTask: (id: string) => Promise<void>;
  removeExtraTask: (id: string) => Promise<void>;
  packItems: PackItem[];
  /** "idag" before 12:00, "i morgon" after: the school day the list is for. */
  packLabel: "idag" | "i morgon";
  /** The school day the packing list is for, YYYY-MM-DD. */
  packDate: string;
  packedIds: string[];
  remindersEnabled: boolean;
  setRemindersEnabled: (on: boolean) => void;
  refresh: () => Promise<void>;
  /** Pass `completed` for a session the Idag lists do not hold (the homework screen). */
  toggleTask: (taskId: string, completed?: boolean) => Promise<void>;
  /** False when tomorrow would be past the homework's date. */
  snoozeTask: (taskId: string) => Promise<boolean>;
  togglePacked: (packId: string) => void;
  addHomework: (input: {
    childId: string;
    title: string;
    subject: SubjectKey;
    homeworkType: HomeworkType;
    dueDate: string;
    studyDates: string[];
    description?: string;
    bringToSchool?: string[];
    studyPlan?: { title: string; date: string }[];
    /** A recurring homework: sessions on these weekdays for this many weeks. */
    recurrence?: { weekdays: number[]; weeks: number; startDate: string };
  }) => Promise<void>;
  removeHomework: (id: string) => Promise<void>;
  addActivity: (input: {
    childId: string;
    title: string;
    emoji: string;
    /** 0 = Sunday … 6 = Saturday. */
    weekdays: number[];
    specificDate?: string;
    startTime?: string;
    endTime?: string;
    packItems?: string[];
  }) => Promise<void>;
  /** Throws when the signed-in person may not remove it (a child). */
  removeActivity: (id: string) => Promise<void>;
  addChild: (name: string, color: string) => Promise<void>;
  clearDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const sample = useMemo(() => buildSampleData(), []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isDemo, setIsDemo] = useState(true);
  const [familyName, setFamilyName] = useState("Exempelfamilj");
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [childrenList, setChildrenList] = useState<ChildItem[]>(sample.children);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>(sample.tasks);
  const [overdueTasks, setOverdueTasks] = useState<TaskItem[]>([]);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(sample.homeworks);
  const [activities, setActivities] = useState<ActivityItem[]>(sample.activities);
  const [packItems, setPackItems] = useState<PackItem[]>(sample.packItems);
  const [extraTasks, setExtraTasks] = useState<ExtraItem[]>(sample.extraTasks);
  const [needsFamily, setNeedsFamily] = useState(false);
  const [role, setRole] = useState<AppContextValue["role"]>("parent");
  const [loadedProgress, setProgress] = useState<ProgressItem[]>([]);
  const [inbox, setInbox] = useState<InboxItem[]>([]);
  const reloadProgress = useCallback(() => {
    getProgress({ today: isoDate(0) })
      .then((r) => setProgress(hasLists(r, ["children"]) ? r.children : []))
      .catch(() => {});
  }, []);
  // The example family has points and a streak too, following what is ticked off today.
  const progress = useMemo(
    () => (isDemo ? sampleProgress(childrenList, [...tasks, ...extraTasks]) : loadedProgress),
    [childrenList, extraTasks, isDemo, loadedProgress, tasks],
  );
  const [packedIds, setPackedIds] = useState<string[]>([]);
  const [weekTasks, setWeekTasks] = useState<TaskItem[]>(sample.tasks);
  const [weekHomeworks, setWeekHomeworks] = useState<HomeworkItem[]>(sample.homeworks);
  const [pack, setPack] = useState(() => packDay(new Date()));
  const packDateRef = useRef(pack.date);
  const [remindersEnabled, setRemindersEnabledState] = useState(false);


  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as { packedDate?: string; packedIds?: string[]; remindersEnabled?: boolean };
        setPackedIds(ticksFor({ ...(parsed.packedDate ? { date: parsed.packedDate } : {}), ...(parsed.packedIds ? { ids: parsed.packedIds } : {}) }, packDay(new Date()).date));
        if (typeof parsed.remindersEnabled === "boolean") setRemindersEnabledState(parsed.remindersEnabled);
      })
      .catch(() => {});
  }, []);

  const persistPrefs = useCallback((nextPacked: string[], nextRem: boolean) => {
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ packedDate: packDay(new Date()).date, packedIds: nextPacked, remindersEnabled: nextRem }),
    ).catch(() => {});
  }, []);

  const setRemindersEnabled = useCallback(
    (on: boolean) => {
      setRemindersEnabledState(on);
      persistPrefs(packedIds, on);
    },
    [packedIds, persistPrefs],
  );

  const togglePacked = useCallback(
    (packId: string) => {
      setPackedIds((prev) => {
        const next = prev.includes(packId) ? prev.filter((x) => x !== packId) : [...prev, packId];
        persistPrefs(next, remindersEnabled);
        return next;
      });
    },
    [persistPrefs, remindersEnabled],
  );

  // Reminders say what is actually left today (lib/reminder-plan.ts); re-planned whenever the lists change.
  const plannedReminders = useMemo(
    () =>
      remindersEnabled
        ? planReminders({
            now: new Date(),
            left: [...overdueTasks, ...tasks].filter((t) => !t.completed).map((t) => t.homeworkTitle),
            unpacked: packItems.filter((p) => !packedIds.includes(p.id)).map((p) => p.label),
            inbox: inbox.map((i) => i.title),
            packLabel: pack.label,
          })
        : [],
    [inbox, overdueTasks, pack.label, packItems, packedIds, remindersEnabled, tasks],
  );
  reminders.useSchedule(plannedReminders);

  const refresh = useCallback(async () => {
    const token = await getAccessToken();
    if (!token || !isBackendAvailable()) {
      setIsSignedIn(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const todayStr = isoDate(0);
      const nextPack = packDay(new Date());
      const [me, today, week, packDayData, inboxData] = await Promise.all([
        getMe(),
        getToday({ date: todayStr }),
        getWeek({ startDate: todayStr }),
        nextPack.date === todayStr ? null : getToday({ date: nextPack.date }),
        listInbox().catch(() => ({ items: [] })),
      ]);
      const packAnswer = packDayData ?? today;
      if (
        !hasLists(me, ["children"]) ||
        !hasLists(today, ["tasks", "overdueTasks", "upcomingHomeworks", "activities", "extraTasks"]) ||
        !hasLists(week, ["tasks", "homeworks"]) ||
        !hasLists(packAnswer, ["packItems"])
      ) {
        // The server answered with something other than the family's data: stay on the example family.
        throw new Error("unexpected answer");
      }
      setInbox(hasLists(inboxData, ["items"]) ? inboxData.items : []);
      // A new packing day starts with nothing ticked.
      if (packDateRef.current !== nextPack.date) setPackedIds([]);
      packDateRef.current = nextPack.date;
      setPack(nextPack);
      setWeekTasks(week.tasks);
      setWeekHomeworks(week.homeworks);
      setIsSignedIn(true);
      setIsDemo(false);
      setFamilyName(me.familyName ?? "Min familj");
      setInviteCode(me.inviteCode);
      setIsPremium(me.isPremium);
      setNeedsFamily(!me.familyId);
      setRole(me.role === "child" || me.role === "admin" ? me.role : "parent");
      reloadProgress();
      setChildrenList(me.children);
      setTasks(today.tasks);
      setOverdueTasks(today.overdueTasks);
      setHomeworks(today.upcomingHomeworks);
      setActivities(today.activities);
      setExtraTasks(today.extraTasks);
      setPackItems((packDayData ?? today).packItems);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setIsSignedIn(false);
      } else {
        setError("Kunde inte hämta dagens läxor just nu.");
      }
    } finally {
      setLoading(false);
    }
  }, [reloadProgress]);

  // Follow the sign-in: load the family when someone signs in, and go back to
  // the example family when they sign out.
  const { session } = useSession();
  const sessionUserId = session?.user.id ?? null;
  const hadSession = useRef(false);
  useEffect(() => {
    if (sessionUserId) {
      hadSession.current = true;
      void refresh();
      return;
    }
    if (!hadSession.current) return;
    hadSession.current = false;
    setIsSignedIn(false);
    setIsDemo(true);
    setFamilyName("Exempelfamilj");
    setInviteCode(null);
    setIsPremium(false);
    setNeedsFamily(false);
    setRole("parent");
    setProgress([]);
    setInbox([]);
    setSelectedChildId(null);
    setChildrenList(sample.children);
    setTasks(sample.tasks);
    setOverdueTasks([]);
    setHomeworks(sample.homeworks);
    setWeekTasks(sample.tasks);
    setWeekHomeworks(sample.homeworks);
    setActivities(sample.activities);
    setExtraTasks(sample.extraTasks);
    setPackItems(sample.packItems);
  }, [sessionUserId, refresh, sample]);

  const toggleTask: AppContextValue["toggleTask"] = useCallback(
    async (taskId, completed) => {
      const target = [...tasks, ...overdueTasks, ...weekTasks].find((t) => t.id === taskId);
      const nextCompleted = completed ?? (target ? !target.completed : undefined);
      if (nextCompleted === undefined) return;
      const apply = (list: TaskItem[]) => list.map((t) => (t.id === taskId ? { ...t, completed: nextCompleted } : t));
      setTasks(apply);
      setOverdueTasks(apply);
      setWeekTasks(apply);
      if (isSignedIn) {
        const result = await updateStudyTask({ id: taskId, completed: nextCompleted });
        reloadProgress();
        if (result.homeworkCompleted && target) {
          // The last session finished the homework: it leaves the upcoming list, as on the web.
          setHomeworks((prev) => prev.filter((h) => h.id !== target.homeworkId));
          setWeekHomeworks((prev) => prev.map((h) => (h.id === target.homeworkId ? { ...h, completed: true } : h)));
        }
      }
    },
    [isSignedIn, overdueTasks, reloadProgress, tasks, weekTasks],
  );

  const snoozeTask: AppContextValue["snoozeTask"] = useCallback(
    async (taskId) => {
      const tomorrow = isoDate(1);
      const target = [...tasks, ...overdueTasks].find((t) => t.id === taskId);
      // Same rule as the web: never past the homework's date.
      if (target && tomorrow > target.dueDate) return false;
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setOverdueTasks((prev) => prev.filter((t) => t.id !== taskId));
      setWeekTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, snoozedUntil: tomorrow } : t)));
      if (isSignedIn) {
        await updateStudyTask({ id: taskId, snoozedUntil: tomorrow });
      }
      return true;
    },
    [isSignedIn, overdueTasks, tasks],
  );

  const addHomework: AppContextValue["addHomework"] = useCallback(
    async (input) => {
      if (isSignedIn) {
        await apiCreateHomework(input);
        await refresh();
        return;
      }
      const child = childrenList.find((c) => c.id === input.childId) ?? childrenList[0];
      const newId = `local-hw-${Date.now()}`;
      const newHw: HomeworkItem = {
        id: newId,
        childId: child?.id ?? input.childId,
        title: input.title,
        subject: input.subject,
        homeworkType: input.homeworkType,
        description: input.description ?? null,
        dueDate: input.dueDate,
        completed: false,
        bringToSchool: input.bringToSchool ?? [],
      };
      setHomeworks((prev) => [newHw, ...prev]);
      setWeekHomeworks((prev) => [newHw, ...prev]);
      const todayStr = isoDate(0);
      if (input.studyDates.includes(todayStr) && child) {
        setTasks((prev) => [
          {
            id: `local-task-${Date.now()}`,
            homeworkId: newId,
            homeworkTitle: input.title,
            subject: input.subject,
            homeworkType: input.homeworkType,
            dueDate: input.dueDate,
            childId: child.id,
            childName: child.name,
            childColor: child.color,
            title: `Pluggpass: ${input.title}`,
            taskDate: todayStr,
            snoozedUntil: null,
            completed: false,
          },
          ...prev,
        ]);
      }
    },
    [childrenList, isSignedIn, refresh],
  );

  const removeHomework = useCallback(
    async (id: string) => {
      setHomeworks((prev) => prev.filter((h) => h.id !== id));
      setWeekHomeworks((prev) => prev.filter((h) => h.id !== id));
      setTasks((prev) => prev.filter((t) => t.homeworkId !== id));
      setOverdueTasks((prev) => prev.filter((t) => t.homeworkId !== id));
      setWeekTasks((prev) => prev.filter((t) => t.homeworkId !== id));
      if (isSignedIn) {
        await apiDeleteHomework({ id });
      }
    },
    [isSignedIn],
  );

  const addActivity: AppContextValue["addActivity"] = useCallback(
    async (input) => {
      if (isSignedIn) {
        await apiCreateActivity(input);
        await refresh();
        return;
      }
      const todayStr = isoDate(0);
      const onToday = input.specificDate ? input.specificDate === todayStr : input.weekdays.includes(new Date().getDay());
      if (!onToday) return;
      setActivities((prev) => [
        ...prev,
        {
          id: `local-act-${Date.now()}`,
          childId: input.childId,
          title: input.title,
          emoji: input.emoji,
          startTime: input.startTime ?? null,
          endTime: input.endTime ?? null,
          weekdays: input.weekdays,
          specificDate: input.specificDate ?? null,
          packItems: input.packItems ?? [],
        },
      ]);
    },
    [isSignedIn, refresh],
  );

  const removeActivity = useCallback(
    async (id: string) => {
      if (isSignedIn) await apiDeleteActivity({ id });
      setActivities((prev) => prev.filter((a) => a.id !== id));
      setPackItems((prev) => prev.filter((p) => !p.id.includes(id)));
    },
    [isSignedIn],
  );

  const addExtraTask: AppContextValue["addExtraTask"] = useCallback(
    async (childId, title) => {
      if (isSignedIn) {
        const created = await apiCreateExtraTask({ childId, title, taskDate: isoDate(0) });
        setExtraTasks((prev) => [...prev, created]);
        return;
      }
      const child = childrenList.find((c) => c.id === childId);
      setExtraTasks((prev) => [
        ...prev,
        { id: `local-extra-${Date.now()}`, childId, childName: child?.name ?? "", title, taskDate: isoDate(0), completed: false },
      ]);
    },
    [childrenList, isSignedIn],
  );

  const toggleExtraTask: AppContextValue["toggleExtraTask"] = useCallback(
    async (id) => {
      const target = extraTasks.find((t) => t.id === id);
      if (!target) return;
      const completed = !target.completed;
      setExtraTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));
      if (!isSignedIn) return;
      try {
        await apiUpdateExtraTask({ id, completed });
        reloadProgress();
      } catch {
        setExtraTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t)));
      }
    },
    [extraTasks, isSignedIn, reloadProgress],
  );

  const removeExtraTask: AppContextValue["removeExtraTask"] = useCallback(
    async (id) => {
      setExtraTasks((prev) => prev.filter((t) => t.id !== id));
      if (isSignedIn) await apiDeleteExtraTask({ id });
    },
    [isSignedIn],
  );

  const addChild = useCallback(
    async (name: string, color: string) => {
      if (isSignedIn) {
        const created = await apiCreateChild({ name, color });
        setChildrenList((prev) => [...prev, created]);
        return;
      }
      setChildrenList((prev) => [...prev, { id: `local-child-${Date.now()}`, name, color, hasAccount: false }]);
    },
    [isSignedIn],
  );

  const clearDemo = useCallback(() => {
    setIsDemo(false);
    setTasks([]);
    setOverdueTasks([]);
    setHomeworks([]);
    setWeekTasks([]);
    setWeekHomeworks([]);
    setActivities([]);
    setExtraTasks([]);
    setPackItems([]);
  }, []);

  const value: AppContextValue = {
    loading,
    error,
    isSignedIn,
    isDemo,
    familyName,
    inviteCode,
    isPremium,
    childrenList,
    selectedChildId,
    setSelectedChildId,
    tasks,
    overdueTasks,
    homeworks,
    activities,
    weekTasks,
    weekHomeworks,
    needsFamily,
    role,
    progress,
    reloadProgress,
    inbox,
    extraTasks,
    addExtraTask,
    toggleExtraTask,
    removeExtraTask,
    packItems,
    packLabel: pack.label,
    packDate: pack.date,
    packedIds,
    remindersEnabled,
    setRemindersEnabled,
    refresh,
    toggleTask,
    snoozeTask,
    togglePacked,
    addHomework,
    removeHomework,
    addActivity,
    removeActivity,
    addChild,
    clearDemo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppProvider");
  return ctx;
}