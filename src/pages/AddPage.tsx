import { useState, useEffect } from 'react';
import { useSearchParams } from '@/lib/router-compat';

import { motion } from 'framer-motion';
import { AppShell } from '@/components/AppShell';
import { AddHomework } from '@/components/AddHomework';
import { SendHomeworkToChild } from '@/components/SendHomeworkToChild';
import { HomeworkInbox } from '@/components/HomeworkInbox';
import { EditHomework } from '@/components/EditHomework';
import { AddActivity } from '@/components/AddActivity';
import { AddTodo } from '@/components/AddTodo';

import { DeleteActivityDialog } from '@/components/DeleteActivityDialog';

import { ChildSwitcher } from '@/components/ChildSwitcher';
import { AddChild } from '@/components/AddChild';
import { useFamily } from '@/hooks/useFamily';
import { SubjectBadge } from '@/components/ui/SubjectBadge';
import { Plus, Calendar, Clock, Trash2, Pencil, Repeat, Flag, AlertTriangle, ListTodo, Send } from 'lucide-react';

const ACTIVITY_DAY_LABELS = ['sön', 'mån', 'tis', 'ons', 'tor', 'fre', 'lör'];
import { HOMEWORK_TYPE_LABELS, HomeworkType } from '@/types/homework';
import { Button } from '@/components/ui/button';
import { format, isPast, parseISO, startOfDay } from 'date-fns';
import { sv } from 'date-fns/locale';
import { Subject } from '@/types/homework';
import type { Tables } from '@/integrations/supabase/types';

type Homework = Tables<'homework'>;
type StudyTask = Tables<'study_tasks'>;

interface HomeworkWithTasks extends Homework {
  tasks: StudyTask[];
}

export default function AddPage() {
  const [showAddHomework, setShowAddHomework] = useState(false);
  const [showSendHomework, setShowSendHomework] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showAddTodo, setShowAddTodo] = useState(false);
  const [showAddChild, setShowAddChild] = useState(false);
  const [editingHomework, setEditingHomework] = useState<HomeworkWithTasks | null>(null);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [deletingActivityId, setDeletingActivityId] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    if (searchParams.get('ny') === '1') {
      setShowAddHomework(true);
      searchParams.delete('ny');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const { homework, inboxHomework, userRole, children, activeChildId, setActiveChildId, deleteHomework, loading, activities, addActivity, updateActivity, deleteActivity, addAdhocTask } = useFamily();

  
  const today = startOfDay(new Date());
  const childHomework = homework.filter((hw) => hw.child_id === activeChildId);
  const childActivities = activities.filter((a) => a.child_id === activeChildId);
  const editingActivity = childActivities.find((a) => a.id === editingActivityId) || null;
  const deletingActivity = childActivities.find((a) => a.id === deletingActivityId) || null;


  
  // Split into: overdue (past due, not completed), active (not past due, not completed), completed
  const overdueHomework = childHomework.filter((hw) => !hw.completed && isPast(parseISO(hw.due_date)) && parseISO(hw.due_date) < today);
  const activeHomework = childHomework.filter((hw) => !hw.completed && parseISO(hw.due_date) >= today);
  const completedHomework = childHomework.filter((hw) => hw.completed);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  
  return (
    <AppShell>
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg z-40 safe-area-top border-b border-border">
        <div className="px-4 py-4 md:px-8">
          <h1 className="text-2xl font-bold mb-4">Läxor 📚</h1>
        </div>
        
        {/* Child switcher */}
        <div className="px-4 pb-3 md:px-8">
          <ChildSwitcher 
            children={children}
            activeChildId={activeChildId}
            onSelectChild={setActiveChildId}
            onAddChild={() => setShowAddChild(true)} 
          />
        </div>
      </header>
      
      <main className="px-4 py-4 space-y-6 md:px-8 md:py-6">
        {/* Add buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            onClick={() => setShowAddHomework(true)}
            className="h-auto py-3 px-2 text-sm flex-col gap-1 shadow-glow-primary"
            size="lg"
          >
            <Plus className="w-4 h-4" />
            <span>Läxa 📚</span>
          </Button>
          <Button
            onClick={() => setShowAddTodo(true)}
            variant="secondary"
            className="h-auto py-3 px-2 text-sm flex-col gap-1"
            size="lg"
            disabled={!activeChildId}
          >
            <ListTodo className="w-4 h-4" />
            <span>Todo ⭐</span>
          </Button>
          <Button
            onClick={() => setShowAddActivity(true)}
            variant="secondary"
            className="h-auto py-3 px-2 text-sm flex-col gap-1"
            size="lg"
          >
            <Plus className="w-4 h-4" />
            <span>Aktivitet 🏃</span>
          </Button>
        </div>

        {/* Send homework to child (parents only) */}
        {userRole !== 'child' && (
          <Button
            onClick={() => setShowSendHomework(true)}
            variant="outline"
            className="w-full h-auto py-3 gap-2 border-2 border-dashed"
            disabled={!activeChildId}
          >
            <Send className="w-4 h-4" />
            <span>Skicka läxa – barnet planerar 📥</span>
          </Button>
        )}

        {/* Inbox */}
        <HomeworkInbox
          items={inboxHomework.filter(hw => hw.child_id === activeChildId)}
          readOnly={userRole !== 'child'}
          childNameById={Object.fromEntries(children.map(c => [c.id, c.name]))}
          onDelete={userRole !== 'child' ? deleteHomework : undefined}
        />

        <div className="md:grid md:grid-cols-2 md:items-start md:gap-6">
        {/* Activities – presented like homework cards */}
        <section className="md:order-2">
          <h2 className="text-lg font-bold mb-3">Aktiviteter 🏃 ({childActivities.length})</h2>

          {childActivities.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-muted-foreground"
            >
              <p>Inga aktiviteter ännu – lägg till en serie 🏃</p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {childActivities.map((act) => {
                const days = act.weekdays ?? [];
                const isSeries = days.length > 0;
                const scheduleStr = isSeries
                  ? `Varje ${days.map((d) => ACTIVITY_DAY_LABELS[d]).join(', ')}`
                  : act.specific_date
                    ? format(new Date(act.specific_date), 'EEE d MMM', { locale: sv })
                    : '';
                const timeStr = [act.start_time?.slice(0, 5), act.end_time?.slice(0, 5)]
                  .filter(Boolean)
                  .join('–');
                const skipped = act.excluded_dates?.length ?? 0;

                return (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl bg-card shadow-card"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs bg-accent/20 text-accent-foreground px-2 py-0.5 rounded-full flex items-center gap-1">
                        {isSeries ? <Repeat className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                        {isSeries ? 'Serie' : 'Enstaka'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingActivityId(act.id)}
                          aria-label="Redigera serie"
                          title="Redigera serie"
                          className="p-1 text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {userRole !== 'child' && (
                          <button
                            onClick={() => setDeletingActivityId(act.id)}
                            aria-label="Ta bort aktivitet"
                            title="Ta bort aktivitet"
                            className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="font-bold text-lg mb-1 flex items-center gap-2 flex-wrap">
                      <span>{act.emoji}</span>
                      {act.title}
                    </h3>

                    <div className="flex items-center gap-3 flex-wrap text-sm text-muted-foreground">
                      {scheduleStr && (
                        <span className="flex items-center gap-1">
                          <Repeat className="w-4 h-4" />
                          {scheduleStr}
                        </span>
                      )}
                      {timeStr && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {timeStr}
                        </span>
                      )}
                    </div>

                    {(act.end_date || skipped > 0) && (
                      <div className="flex items-center gap-3 flex-wrap mt-2 text-xs text-muted-foreground">
                        {act.end_date && (
                          <span>Pågår t.o.m. {format(new Date(act.end_date), 'd MMM', { locale: sv })}</span>
                        )}
                        {skipped > 0 && <span>{skipped} hoppad{skipped === 1 ? ' dag' : 'a dagar'}</span>}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        

        
        <div className="space-y-6 md:order-1">
        {/* Overdue homework */}
        {overdueHomework.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-3 text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Försenade ({overdueHomework.length})
            </h2>
            
            <div className="space-y-3">
              {overdueHomework.map((hw) => (
                <motion.div
                  key={hw.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-destructive/10 border border-destructive/30 shadow-card"
                >
                  <div className="flex items-start justify-between mb-2">
                    <SubjectBadge subject={hw.subject as Subject} size="sm" />
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingHomework(hw)}
                        className="p-1 text-muted-foreground hover:text-primary transition-colors"
                        title="Redigera uppgifter"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteHomework(hw.id)}
                        className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <h3 className="font-bold text-lg mb-1 flex items-center gap-2 flex-wrap">
                    {hw.title}
                    {hw.homework_type && hw.homework_type !== 'inlamning' && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Flag className="w-3 h-3" />
                        {HOMEWORK_TYPE_LABELS[hw.homework_type as HomeworkType]}
                      </span>
                    )}
                  </h3>
                  
                  <div className="flex items-center gap-2 text-sm text-destructive mb-3">
                    <Flag className="w-4 h-4" />
                    <span>
                      Försenad: {format(new Date(hw.due_date), 'EEE d MMM', { locale: sv })}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-destructive transition-all"
                          style={{
                            width: hw.tasks.length > 0
                              ? `${(hw.tasks.filter((t) => t.completed).length / hw.tasks.length) * 100}%`
                              : '0%',
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {hw.tasks.filter((t) => t.completed).length}/{hw.tasks.length} uppgifter
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}
        
        {/* Active homework */}
        <section>
          <h2 className="text-lg font-bold mb-3">Aktiva ({activeHomework.length})</h2>
          
          {activeHomework.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-muted-foreground"
            >
              <p>Inga aktiva läxor! 🎉</p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {activeHomework.map((hw) => (
                <motion.div
                  key={hw.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-card shadow-card"
                >
                  <div className="flex items-start justify-between mb-2">
                    <SubjectBadge subject={hw.subject as Subject} size="sm" />
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingHomework(hw)}
                        className="p-1 text-muted-foreground hover:text-primary transition-colors"
                        title="Redigera uppgifter"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteHomework(hw.id)}
                        className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <h3 className="font-bold text-lg mb-1 flex items-center gap-2 flex-wrap">
                    {hw.title}
                    {hw.homework_type && hw.homework_type !== 'inlamning' && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Flag className="w-3 h-3" />
                        {HOMEWORK_TYPE_LABELS[hw.homework_type as HomeworkType]}
                      </span>
                    )}
                    {hw.is_recurring && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Repeat className="w-3 h-3" />
                        Återkommande
                      </span>
                    )}
                  </h3>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <Flag className="w-4 h-4" />
                    <span>
                      {hw.is_recurring 
                        ? `Pågår t.o.m. ${format(new Date(hw.due_date), 'd MMM', { locale: sv })}`
                        : `${HOMEWORK_TYPE_LABELS[(hw.homework_type as HomeworkType) || 'inlamning']} ${format(new Date(hw.due_date), 'EEE d MMM', { locale: sv })}`
                      }
                    </span>
                  </div>
                  
                  {hw.description && (
                    <p className="text-sm text-muted-foreground mb-3">
                      {hw.description}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-success transition-all"
                          style={{
                            width: hw.tasks.length > 0
                              ? `${(hw.tasks.filter((t) => t.completed).length / hw.tasks.length) * 100}%`
                              : '0%',
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {hw.tasks.filter((t) => t.completed).length}/{hw.tasks.length} uppgifter
                      </span>
                    </div>
                    
                    {hw.bring_to_school && hw.bring_to_school.length > 0 && (
                      <span className="text-xs text-accent">
                        🎒 {hw.bring_to_school.length} saker
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
        
        {/* Completed homework */}
        {completedHomework.length > 0 && (
          <section>
            <h2 className="text-lg font-bold mb-3 text-muted-foreground">
              Klara ({completedHomework.length})
            </h2>
            
            <div className="space-y-2">
              {completedHomework.map((hw) => (
                <motion.div
                  key={hw.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-3 rounded-xl bg-success/10 flex items-center gap-3"
                >
                  <SubjectBadge subject={hw.subject as Subject} size="sm" showLabel={false} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{hw.title}</p>
                    {hw.needs_more_practice && (
                      <p className="text-xs text-accent">📖 Övning schemalagd</p>
                    )}
                  </div>
                  <span className="text-success text-lg">✓</span>
                </motion.div>
              ))}
            </div>
          </section>
        )}
        </div>
        </div>
      </main>

      
      
      <SendHomeworkToChild open={showSendHomework} onClose={() => setShowSendHomework(false)} />
      <DeleteActivityDialog
        open={!!deletingActivity}
        onClose={() => setDeletingActivityId(null)}
        activity={deletingActivity}
        onDeleteSeries={deleteActivity}
      />


      <AddHomework open={showAddHomework} onClose={() => setShowAddHomework(false)} />
      <AddChild open={showAddChild} onClose={() => setShowAddChild(false)} />
      {activeChildId && (
        <AddActivity
          open={showAddActivity}
          onClose={() => setShowAddActivity(false)}
          onAdd={(data) => addActivity(activeChildId, data)}
        />
      )}
      {editingActivity && (
        <AddActivity
          open={true}
          onClose={() => setEditingActivityId(null)}
          activity={editingActivity}
          onUpdate={updateActivity}
        />
      )}

      {activeChildId && (
        <AddTodo
          open={showAddTodo}
          onClose={() => setShowAddTodo(false)}
          childId={activeChildId}
          onAdd={addAdhocTask}
        />
      )}
      {editingHomework && (
        <EditHomework 
          open={true} 
          onClose={() => setEditingHomework(null)} 
          homework={editingHomework}
        />
      )}
    </AppShell>
  );
}
