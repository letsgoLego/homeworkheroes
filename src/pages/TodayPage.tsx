import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Helmet } from 'react-helmet-async';

import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { sv } from 'date-fns/locale';
import { useFamily } from '@/hooks/useFamily';
import { TaskCard } from '@/components/TaskCard';
import { BringToSchool } from '@/components/BringToSchool';
import { ChildSwitcher } from '@/components/ChildSwitcher';
import { AddChild } from '@/components/AddChild';
import { AppShell } from '@/components/AppShell';
import { WeatherWidget } from '@/components/WeatherWidget';
import { StreakStats } from '@/components/StreakStats';
import { SubjectBadge } from '@/components/ui/SubjectBadge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarClock, Sun, Backpack, Bell, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Subject } from '@/types/homework';
import { RecurringPackItems } from '@/components/RecurringPackItems';
import { AddAdhocTask } from '@/components/AddAdhocTask';
import { AdhocTaskCard } from '@/components/AdhocTaskCard';
import { ActivityCard } from '@/components/ActivityCard';
import { AddActivity } from '@/components/AddActivity';
import { DeleteActivityDialog } from '@/components/DeleteActivityDialog';
import { PrepChecklist } from '@/components/PrepChecklist';

import { IntroTour } from '@/components/IntroTour';
import { NudgeButton } from '@/components/NudgeButton';
import { useChildHeartbeat } from '@/hooks/useChildPresence';
import { PerfectDaySplash } from '@/components/PerfectDaySplash';
import { ChildWeekDashboard } from '@/components/ChildWeekDashboard';
import { HolidayBanner } from '@/components/HolidayBanner';
import { HomeworkInbox } from '@/components/HomeworkInbox';
import { GettingStartedCard } from '@/components/GettingStartedCard';
import { PremiumOfferCard } from '@/components/PremiumOfferCard';
import { PluggcoachStartCard } from '@/components/PluggcoachStartCard';
import { YearReviewCard } from '@/components/YearReviewCard';
import { computeCurrentStreak } from '@/lib/streak';
import { track } from '@/lib/analytics';
import { scheduleInboxReminder } from '@/lib/nativeNotifications';

export default function TodayPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showAddChild, setShowAddChild] = useState(false);
  const [refetchAttempted, setRefetchAttempted] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [deletingActivityId, setDeletingActivityId] = useState<string | null>(null);

  const {
    family,
    homework,
    inboxHomework,
    children,
    activeChildId,
    setActiveChildId,
    loading,
    userRole,
    getTasksForDate,
    getItemsToBringForDate,
    getPrepItemsForDate,
    toggleTask,
    deleteTask,
    snoozeTask,
    unsnoozeTask,
    getRecurringPackItemsForChild,
    addRecurringPackItem,
    deleteRecurringPackItem,
    addAdhocTask,
    adhocTasks,
    toggleAdhocTask,
    deleteAdhocTask,
    getAdhocTasksForDate,
    toggleHomeworkComplete,
    getActivitiesForDate,
    activities,
    updateActivity,
    deleteActivity,
    skipActivityDate,
    deleteHomework,

    refetch,
  } = useFamily();
  
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const activeChild = children.find((c) => c.id === activeChildId);

  // Child account heartbeat: pings last_seen_at so parents see presence dot
  useChildHeartbeat(userRole === 'child' ? activeChildId : null, userRole === 'child');

  // Perfect-day splash state — shown once per child per day
  const [splashOpen, setSplashOpen] = useState(false);
  const [splashStreak, setSplashStreak] = useState(0);
  const prevAllDoneRef = useRef<boolean | null>(null);

  useEffect(() => {
    if (!activeChildId) {
      prevAllDoneRef.current = null;
      return;
    }
    const todayStudy = homework
      .filter(hw => hw.child_id === activeChildId)
      .flatMap(hw => hw.tasks)
      .filter(t => {
        const isToday = t.task_date === todayStr && (!t.snoozed_until || t.snoozed_until <= todayStr);
        const isSnoozedToToday = t.snoozed_until === todayStr;
        const isOverdue = !t.completed && t.task_date < todayStr && (!t.snoozed_until || t.snoozed_until <= todayStr);
        return isToday || isSnoozedToToday || isOverdue;
      });
    const todayAdhoc = adhocTasks.filter(t => t.child_id === activeChildId && t.task_date === todayStr);
    const all = [...todayStudy, ...todayAdhoc];

    if (all.length === 0) { prevAllDoneRef.current = null; return; }

    const allDone = all.every(t => t.completed);
    const prev = prevAllDoneRef.current;
    prevAllDoneRef.current = allDone;

    if (allDone && prev === false) {
      const flagKey = `laxhjalpen_perfect_splash_${todayStr}_${activeChildId}`;
      if (!localStorage.getItem(flagKey)) {
        const streak = computeCurrentStreak(homework, adhocTasks, activeChildId);
        setSplashStreak(streak);
        setSplashOpen(true);
        track('perfect_day', { streak });
        if (streak > 0 && [2, 3, 7, 14, 30].includes(streak)) {
          track('streak_milestone', { streak });
        }
        localStorage.setItem(flagKey, '1');
      }
    }
  }, [homework, adhocTasks, activeChildId, todayStr]);

  // Remind the child (on device) about homework waiting in the inbox
  const inboxForChild = inboxHomework.filter(hw => hw.child_id === activeChildId);
  useEffect(() => {
    if (userRole !== 'child') return;
    if (inboxForChild.length === 0) return;
    scheduleInboxReminder(inboxForChild.length);
  }, [userRole, inboxForChild.length]);
  
  // Don't redirect while still loading user role information
  // This prevents premature redirects for child accounts and invited parents
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  
  // Redirect to onboarding only for brand-new accounts (created < 10 min ago)
  // that have no family yet. To avoid race conditions where a parent has just
  // joined a family but the cached query hasn't refreshed, we first try a
  // refetch and only redirect if the role is still missing.
  // Any signed-in account without a family (e.g. a partner whose invite was
  // lost during Google sign-in) is sent to onboarding to join or create one.
  if (!userRole && user) {
    {
      if (!refetchAttempted) {
        setRefetchAttempted(true);
        refetch();
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        );
      }
      navigate('/onboarding', { replace: true });
      return null;
    }
  }
  
  const tomorrow = addDays(today, 1);
  const currentHour = today.getHours();
  
  // Dynamic: after 12pm show tomorrow's items, before 12pm show today's
  const isAfternoon = currentHour >= 12;
  const bringToSchoolDate = isAfternoon ? tomorrow : today;
  const bringToSchoolLabel = isAfternoon ? 'imorgon' : 'idag';
  
  const todayTasks = activeChildId ? getTasksForDate(activeChildId, today) : [];
  const todayAdhocTasks = activeChildId ? getAdhocTasksForDate(activeChildId, today) : [];
  const itemsToBringData = activeChildId ? getItemsToBringForDate(activeChildId, bringToSchoolDate) : { homeworkItems: [], recurringItems: [] };
  const hasItemsToBring = itemsToBringData.homeworkItems.length > 0 || itemsToBringData.recurringItems.length > 0;
  const todayActivities = activeChildId ? getActivitiesForDate(activeChildId, today) : [];
  const editingActivity = activities.find((a) => a.id === editingActivityId) || null;
  const deletingActivity = activities.find((a) => a.id === deletingActivityId) || null;

  // Prep block: evening (from 12:00) prepares tomorrow, morning shows what to bring today
  const prepDate = isAfternoon ? tomorrow : today;
  const prepVariant: 'tomorrow' | 'today' = isAfternoon ? 'tomorrow' : 'today';
  const prepItems = activeChildId ? getPrepItemsForDate(activeChildId, prepDate) : [];


  
  // Get homework due on pack date (today before 12, tomorrow after 12)
  const packDateHomework = homework.filter(hw => {
    if (hw.child_id !== activeChildId) return false;
    const dueDate = format(new Date(hw.due_date), 'yyyy-MM-dd');
    return dueDate === format(bringToSchoolDate, 'yyyy-MM-dd');
  });
  
  // Get homework with reminders for today
  const homeworkWithReminders = homework.filter(hw => {
    if (hw.child_id !== activeChildId) return false;
    if (hw.completed) return false;
    return hw.reminder_date === todayStr && !hw.reminder_sent;
  });
  
  const upcomingHomework = homework
    .filter(hw => hw.child_id === activeChildId && !hw.completed)
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 3);

  // Next future study day per homework – shown when today is empty so planned
  // homework far ahead doesn't make the app look empty.
  const nextUpcomingTasks = homework
    .filter(hw => hw.child_id === activeChildId && !hw.completed)
    .map(hw => {
      const task = hw.tasks
        .filter(t => !t.completed && t.task_date > todayStr)
        .sort((a, b) => a.task_date.localeCompare(b.task_date))[0];
      return task ? { task, hw } : null;
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((a, b) => a.task.task_date.localeCompare(b.task.task_date))
    .slice(0, 3);
  
  // Filter tasks: 
  // - Active incomplete: not completed AND (not snoozed OR snoozed to today - these "woke up")
  // - Snoozed away: snoozed to a future date (after today)
  // - Completed: completed tasks
  const incompleteTasks = todayTasks
    .filter((t) => !t.task.completed && (!t.task.snoozed_until || t.task.snoozed_until <= todayStr))
    .sort((a, b) => (a.daysOld || 0) - (b.daysOld || 0));
  const snoozedAwayTasks = todayTasks.filter((t) => !t.task.completed && t.task.snoozed_until && t.task.snoozed_until > todayStr);
  const completedTasks = todayTasks.filter((t) => t.task.completed);
  
  // Filter adhoc tasks
  const incompleteAdhocTasks = todayAdhocTasks.filter((t) => !t.completed);
  const completedAdhocTasks = todayAdhocTasks.filter((t) => t.completed);
  
  // Combined counts for display
  const totalIncompleteTasks = incompleteTasks.length + incompleteAdhocTasks.length;
  const hasAnyTasks = todayTasks.length > 0 || todayAdhocTasks.length > 0;
  
  // Helper to check if snoozing is allowed (tomorrow must not be past due date)
  const tomorrowStr = format(tomorrow, 'yyyy-MM-dd');
  const canSnoozeTask = (dueDate: string) => tomorrowStr <= dueDate;
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  
  return (
    <AppShell>
      <Helmet>
        <title>Idag – Läxhjälp</title>
        <meta name="description" content="Dagens läxor, prov och packlistor – samlat på ett ställe i Läxhjälp." />
        <link rel="canonical" href="https://laxhjalp.app/" />
        <meta property="og:title" content="Idag – Läxhjälp" />
        <meta property="og:url" content="https://laxhjalp.app/" />
      </Helmet>
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg z-40 safe-area-top border-b border-border">
        <div className="px-4 py-4 md:px-8">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-celebration" />
              <span className="text-sm text-muted-foreground font-medium">
                {format(today, 'EEEE d MMMM', { locale: sv })}
              </span>
            </div>
          </div>
          <div className="flex items-end justify-between gap-3">
            <h1 className="text-2xl font-bold">
              {activeChild ? `Hej, ${activeChild.name}! 👋` : 'Välkommen!'}
            </h1>
            {userRole !== 'child' && activeChild && totalIncompleteTasks > 0 && (
              <NudgeButton
                childId={activeChild.id}
                childName={activeChild.name}
                hasAccount={!!activeChild.has_account}
              />
            )}
          </div>
        </div>
        
        {/* Child switcher - only for parents */}
        {userRole !== 'child' && (
          <div className="px-4 pb-3 md:px-8">
            <ChildSwitcher 
              children={children}
              activeChildId={activeChildId}
              onSelectChild={setActiveChildId}
              onAddChild={() => setShowAddChild(true)} 
            />
          </div>
        )}
      </header>
      
      <main className="px-4 py-4 md:px-8 md:py-6">
        <Tabs defaultValue="today" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="today" className="flex items-center gap-2">
              <Sun className="w-4 h-4" />
              Idag
            </TabsTrigger>
            <TabsTrigger value="streak" className="flex items-center gap-2">
              <Flame className="w-4 h-4" />
              Streak
            </TabsTrigger>
            <TabsTrigger value="pack" className="flex items-center gap-2">
              <Backpack className="w-4 h-4" />
              Packa
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="today" className="space-y-6 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0 [&>section]:min-w-0">
            {/* Getting-started checklist for new parents */}
            {userRole !== 'child' && (
              <GettingStartedCard
                children={children}
                homeworkCount={homework.length}
                onChildUpdated={refetch}
                onAddChild={() => setShowAddChild(true)}
              />
            )}

            {userRole !== 'child' && children.length > 0 && homework.length === 0 && (
              <PluggcoachStartCard childName={activeChild?.name} />
            )}

            {userRole !== 'child' && <PremiumOfferCard familyId={family?.id} />}

            {/* Year in Review, 15 Dec – 15 Jan */}
            <YearReviewCard isChild={userRole === 'child'} children={children} activeChildId={activeChildId} />

            {/* Holiday mode banner */}
            <HolidayBanner childId={activeChildId} />

            {/* Homework inbox: parent sends, child plans */}
            <HomeworkInbox
              items={inboxForChild}
              readOnly={userRole !== 'child'}
              childNameById={Object.fromEntries(children.map(c => [c.id, c.name]))}
              onDelete={userRole !== 'child' ? deleteHomework : undefined}
            />

            {/* Child weekly dashboard - peppar barnet att komma i mål */}
            {userRole === 'child' && activeChild && (
              <ChildWeekDashboard
                childId={activeChild.id}
                childName={activeChild.name}
                homework={homework}
                adhocTasks={adhocTasks}
              />
            )}

            {/* Reminders section */}
            {homeworkWithReminders.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-warning/10 border-2 border-warning/30"
              >
                <h3 className="font-bold flex items-center gap-2 text-warning mb-3">
                  <Bell className="w-5 h-5" />
                  Påminnelse - 2 dagar kvar!
                </h3>
                <div className="space-y-2">
                  {homeworkWithReminders.map((hw) => (
                    <div key={hw.id} className="flex items-center gap-3 p-2 rounded-xl bg-background/50">
                      <SubjectBadge subject={hw.subject as Subject} size="sm" showLabel={false} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{hw.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Inlämning {format(new Date(hw.due_date), 'EEEE d MMM', { locale: sv })}
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {hw.tasks.filter((t) => t.completed).length}/{hw.tasks.length} klart
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
            
            {/* Today's activities */}
            {todayActivities.length > 0 && (
              <section>
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-accent/30 flex items-center justify-center">
                    🏃
                  </span>
                  Aktiviteter idag
                </h2>
                <div className="space-y-2">
                  {todayActivities.map((act) => (
                    <ActivityCard
                      key={act.id}
                      activity={act}
                      onEdit={userRole !== 'child' ? setEditingActivityId : undefined}
                      onDelete={userRole !== 'child' ? setDeletingActivityId : undefined}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Prep / bring checklist */}
            <PrepChecklist date={prepDate} items={prepItems} variant={prepVariant} />



            {/* Today's tasks */}
            <section>
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  📝
                </span>
                Dagens uppgifter
                {totalIncompleteTasks > 0 && (
                  <span className="text-sm font-normal text-muted-foreground">
                    ({totalIncompleteTasks} kvar)
                  </span>
                )}
              </h2>
              
              <AnimatePresence mode="popLayout">
                {!hasAnyTasks ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="text-5xl mb-4"
                    >
                      🎉
                    </motion.div>
                    <p className="text-lg font-medium">Inga uppgifter idag!</p>
                    <p className="text-muted-foreground">Njut av din lediga tid!</p>

                    {nextUpcomingTasks.length > 0 && (
                      <div className="mt-6 text-left rounded-2xl border border-primary/20 bg-card p-4 space-y-3">
                        <p className="font-semibold text-sm">Kommande läxor & prov</p>
                        {nextUpcomingTasks.map(({ task, hw }) => (
                          <div key={task.id} className="flex items-center gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{hw.title}</p>
                              <p className="text-xs text-muted-foreground">
                                Nästa pluggdag {format(parseISO(task.task_date), 'EEE d MMM', { locale: sv })}
                              </p>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => toggleTask(task.id, true)}>
                              Gör idag
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Add adhoc task button when empty */}
                    {activeChildId && (
                      <div className="mt-4">
                        <AddAdhocTask 
                          onAdd={(title) => addAdhocTask(activeChildId, title, todayStr)} 
                        />
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="space-y-3">
                    {incompleteTasks.map(({ task, homework: hw, wasSnoozed, daysOld }) => (
                      <TaskCard 
                        key={task.id} 
                        task={{
                          id: task.id,
                          homeworkId: task.homework_id,
                          title: task.title,
                          date: task.task_date,
                          completed: task.completed,
                          completedAt: task.completed_at || undefined,
                          snoozedUntil: task.snoozed_until || undefined,
                        }}
                        homework={{
                          id: hw.id,
                          title: hw.title,
                          subject: hw.subject as Subject,
                          dueDate: hw.due_date,
                          childId: hw.child_id,
                          createdAt: hw.created_at,
                          tasks: hw.tasks.map(t => ({
                            id: t.id,
                            homeworkId: t.homework_id,
                            title: t.title,
                            date: t.task_date,
                            completed: t.completed,
                          })),
                          completed: hw.completed,
                        }}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                        onSnooze={snoozeTask}
                        onUnsnooze={unsnoozeTask}
                        wasSnoozed={wasSnoozed}
                        canSnooze={canSnoozeTask(hw.due_date)}
                        daysOld={daysOld}
                      />
                    ))}
                    
                    {/* Adhoc tasks (incomplete) */}
                    {incompleteAdhocTasks.map((task) => (
                      <AdhocTaskCard
                        key={task.id}
                        task={task}
                        onToggle={toggleAdhocTask}
                        onDelete={deleteAdhocTask}
                      />
                    ))}
                    
                    {/* Add adhoc task button */}
                    {activeChildId && (
                      <AddAdhocTask 
                        onAdd={(title) => addAdhocTask(activeChildId, title, todayStr)} 
                      />
                    )}
                    
                    {/* Completed and Snoozed Away section */}
                    {(completedTasks.length > 0 || snoozedAwayTasks.length > 0 || completedAdhocTasks.length > 0) && (
                      <>
                        <div className="flex items-center gap-2 pt-4">
                          <div className="h-px flex-1 bg-border" />
                          <span className="text-xs text-muted-foreground font-medium">
                            Klart & Snoozat ({completedTasks.length + snoozedAwayTasks.length + completedAdhocTasks.length})
                          </span>
                          <div className="h-px flex-1 bg-border" />
                        </div>
                        
                        {/* Tasks snoozed away from today */}
                        {snoozedAwayTasks.map(({ task, homework: hw }) => (
                          <TaskCard 
                            key={task.id} 
                            task={{
                              id: task.id,
                              homeworkId: task.homework_id,
                              title: task.title,
                              date: task.task_date,
                              completed: task.completed,
                              completedAt: task.completed_at || undefined,
                              snoozedUntil: task.snoozed_until || undefined,
                            }}
                            homework={{
                              id: hw.id,
                              title: hw.title,
                              subject: hw.subject as Subject,
                              dueDate: hw.due_date,
                              childId: hw.child_id,
                              createdAt: hw.created_at,
                              tasks: hw.tasks.map(t => ({
                                id: t.id,
                                homeworkId: t.homework_id,
                                title: t.title,
                                date: t.task_date,
                                completed: t.completed,
                              })),
                              completed: hw.completed,
                            }}
                            onToggle={toggleTask}
                            onDelete={deleteTask}
                            onSnooze={snoozeTask}
                            onUnsnooze={unsnoozeTask}
                            isSnoozed
                            canSnooze={canSnoozeTask(hw.due_date)}
                          />
                        ))}
                        
                        {/* Completed tasks */}
                        {completedTasks.map(({ task, homework: hw }) => (
                          <TaskCard 
                            key={task.id} 
                            task={{
                              id: task.id,
                              homeworkId: task.homework_id,
                              title: task.title,
                              date: task.task_date,
                              completed: task.completed,
                              completedAt: task.completed_at || undefined,
                              snoozedUntil: task.snoozed_until || undefined,
                            }}
                            homework={{
                              id: hw.id,
                              title: hw.title,
                              subject: hw.subject as Subject,
                              dueDate: hw.due_date,
                              childId: hw.child_id,
                              createdAt: hw.created_at,
                              tasks: hw.tasks.map(t => ({
                                id: t.id,
                                homeworkId: t.homework_id,
                                title: t.title,
                                date: t.task_date,
                                completed: t.completed,
                              })),
                              completed: hw.completed,
                            }}
                            onToggle={toggleTask}
                            onDelete={deleteTask}
                            onSnooze={snoozeTask}
                            onUnsnooze={unsnoozeTask}
                          />
                        ))}
                        
                        {/* Completed adhoc tasks */}
                        {completedAdhocTasks.map((task) => (
                          <AdhocTaskCard
                            key={task.id}
                            task={task}
                            onToggle={toggleAdhocTask}
                            onDelete={deleteAdhocTask}
                          />
                        ))}
                      </>
                    )}
                  </div>
                )}
              </AnimatePresence>
            </section>
            
            {/* Upcoming due dates */}
            {upcomingHomework.length > 0 && (
              <section>
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-accent/30 flex items-center justify-center">
                    <CalendarClock className="w-4 h-4 text-accent" />
                  </span>
                  Kommande
                </h2>
                
                <div className="space-y-2">
                  {upcomingHomework.map((hw) => (
                    <motion.div
                      key={hw.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-card shadow-soft"
                    >
                      <SubjectBadge subject={hw.subject as Subject} size="sm" showLabel={false} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{hw.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Inlämning {format(new Date(hw.due_date), 'EEE d MMM', { locale: sv })}
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {hw.tasks.filter((t) => t.completed).length}/{hw.tasks.length} klart
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </TabsContent>
          
          <TabsContent value="streak" className="space-y-6">
            <div className="mb-2">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-primary" />
                </span>
                Min progress
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Så här går det för dig!
              </p>
            </div>
            
            {activeChildId && (
              <StreakStats homework={homework} childId={activeChildId} adhocTasks={adhocTasks} />
            )}
            
            {!activeChildId && (
              <div className="text-center py-12 text-muted-foreground">
                <p>Välj ett barn för att se streaks</p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="pack" className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-muted-foreground">
                Ta med {bringToSchoolLabel} ({format(bringToSchoolDate, 'EEEE d MMMM', { locale: sv })})
              </span>
            </div>
            
            {/* Weather for packing day */}
            <WeatherWidget date={bringToSchoolDate} />
            
            {/* Unified pack & homework checklist */}
            <BringToSchool 
              packDate={bringToSchoolDate}
              items={itemsToBringData.homeworkItems.map(item => ({
                homework: {
                  ...item.homework,
                  id: item.homework.id,
                  title: item.homework.title,
                  subject: item.homework.subject as Subject,
                  dueDate: item.homework.due_date,
                  childId: item.homework.child_id,
                  createdAt: item.homework.created_at,
                  tasks: [],
                  completed: item.homework.completed,
                  homeworkType: (item.homework.homework_type as 'inlamning' | 'forhor') || 'inlamning',
                },
                items: item.items as string[],
              }))} 
              recurringItems={itemsToBringData.recurringItems}
              homeworkDue={packDateHomework.map(hw => ({
                id: hw.id,
                title: hw.title,
                subject: hw.subject,
                homework_type: hw.homework_type,
                completed: hw.completed,
                tasks: hw.tasks.map(t => ({ id: t.id, completed: t.completed })),
                bring_to_school: hw.bring_to_school,
              }))}
              onToggleHomeworkComplete={toggleHomeworkComplete}
            />
            
            {!hasItemsToBring && packDateHomework.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-5xl mb-4"
                >
                  🎒
                </motion.div>
                <p className="text-lg font-medium">Inget att packa!</p>
                <p className="text-muted-foreground">Inga läxor eller saker att ta med</p>
              </motion.div>
            )}
            
            {/* Recurring pack items management */}
            {activeChildId && (
              <div className="mt-6 pt-6 border-t border-border">
                <RecurringPackItems
                  items={getRecurringPackItemsForChild(activeChildId).map(item => ({
                    id: item.id,
                    itemName: item.item_name,
                    weekdays: item.weekdays,
                  }))}
                  onAdd={(itemName, weekdays) => addRecurringPackItem(activeChildId, itemName, weekdays)}
                  onDelete={deleteRecurringPackItem}
                />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      
      
      <AddChild open={showAddChild} onClose={() => setShowAddChild(false)} />
      <IntroTour />
      <DeleteActivityDialog
        open={!!deletingActivity}
        onClose={() => setDeletingActivityId(null)}
        activity={deletingActivity}
        date={today}
        onDeleteSeries={deleteActivity}
        onSkipDate={skipActivityDate}
      />

      {editingActivity && (
        <AddActivity
          open={true}
          onClose={() => setEditingActivityId(null)}
          activity={editingActivity}
          onUpdate={updateActivity}
        />
      )}
      <PerfectDaySplash
        open={splashOpen}
        streak={splashStreak}
        childName={activeChild?.name ?? ''}
        onClose={() => setSplashOpen(false)}
      />
    </AppShell>
  );
}
