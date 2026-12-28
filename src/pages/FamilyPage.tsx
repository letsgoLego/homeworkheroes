import { useEffect, useState } from 'react';

import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from '@/lib/router-compat';
import { AppShell } from '@/components/AppShell';
import { AddChild } from '@/components/AddChild';
import { ManageChildAccount } from '@/components/ManageChildAccount';
import { useFamily } from '@/hooks/useFamily';
import { useAuth } from '@/contexts/AuthContext';
import { Users, Download, Smartphone, LogOut, Copy, Check, Settings, UserPlus, ExternalLink, Crown, CreditCard, BarChart3, ChevronRight, CircleHelp } from 'lucide-react';
import { HelpQuestionDialog } from '@/components/HelpQuestionButton';
import { NotificationSettings } from '@/components/NotificationSettings';
import { UpdateAppButton } from '@/components/UpdateAppButton';
import { ShareAppButton } from '@/components/ShareAppButton';

import { FamilyMembers } from '@/components/FamilyMembers';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { sv } from 'date-fns/locale';
import type { Tables } from '@/integrations/supabase/types';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { UpgradeModal } from '@/components/UpgradeModal';
import { useIsAdmin } from '@/hooks/useIsAdmin';


type Child = Tables<'children'>;

export default function FamilyPage() {
  const navigate = useNavigate();
  const [showAddChild, setShowAddChild] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const { children, homework, family, loading, refetch } = useFamily();
  const { signOut, user } = useAuth();
  const { subscribed, status: subStatus, subscriptionEnd, openCustomerPortal, checkSubscription } = useSubscriptionContext();
  const { isAdmin } = useIsAdmin();

  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Back from the checkout or the billing portal: fetch the real status at once
  // instead of showing the cached plan.
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    const checkout = searchParams.get('checkout');
    const billing = searchParams.get('billing');
    if (!checkout && !billing) return;
    const next = new URLSearchParams(searchParams);
    next.delete('checkout');
    next.delete('billing');
    setSearchParams(next, { replace: true });
    if (checkout === 'cancel') return;
    let cancelled = false;
    (async () => {
      for (let attempt = 0; attempt < 5 && !cancelled; attempt++) {
        const active = await checkSubscription(true);
        if (checkout !== 'success') return;
        if (active) {
          if (!cancelled) toast.success('Premium är aktiverat! 🎉');
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      if (!cancelled) toast.info('Betalningen behandlas – Premium aktiveras inom någon minut.');
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  
  // Listen for install prompt
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }
  
  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        toast.success('Appen installerad! 🎉');
      }
      setDeferredPrompt(null);
    } else {
      toast.info('För att installera: tryck på delningsknappen och "Lägg till på hemskärmen"');
    }
  };
  
  const handleCopyInviteCode = () => {
    if (family?.invite_code) {
      navigator.clipboard.writeText(family.invite_code);
      setCopied(true);
      toast.success('Inbjudningskod kopierad!');
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  const handleSignOut = async () => {
    await signOut();
    toast.success('Utloggad');
  };
  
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
        <div className="px-4 py-4 flex items-center justify-between md:px-8">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6" />
            {family?.name || 'Familj'}
          </h1>
          <Button variant="ghost" size="icon" onClick={handleSignOut}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>
      
      <main className="px-4 py-4 space-y-6 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0 md:px-8 md:py-6">
        {/* Admin link */}
        {isAdmin && (
          <Button variant="outline" className="w-full" onClick={() => navigate('/admin')}>
            <BarChart3 className="w-4 h-4 mr-2" />
            Adminöversikt
            <ChevronRight className="w-4 h-4 ml-auto" />
          </Button>
        )}

        {/* Subscription Status */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-2xl ${subscribed ? 'bg-gradient-to-br from-celebration/10 to-primary/10 border-2 border-celebration/20' : 'bg-secondary'}`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${subscribed ? 'bg-celebration/20' : 'bg-muted'}`}>
              <Crown className={`w-5 h-5 ${subscribed ? 'text-celebration' : 'text-muted-foreground'}`} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold">
                {subscribed ? 'Premium' : 'Gratisplan'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {subscribed && subStatus === 'active' && 'Aktiv prenumeration'}
                {subscribed && subStatus === 'gifted' && '🎁 Premium-gåva'}
                {subscribed && subStatus === 'trial' && subscriptionEnd && (
                  <>🎁 Gratis Premium till och med {format(new Date(subscriptionEnd), 'd MMMM yyyy', { locale: sv })} – förnyas inte automatiskt</>
                )}
                {subscribed && subStatus === 'canceled' && subscriptionEnd && (
                  <>Aktiv till {format(new Date(subscriptionEnd), 'd MMMM yyyy', { locale: sv })}</>
                )}
                {!subscribed && 'Max 3 aktiva läxor per barn'}
              </p>
            </div>
          </div>
          {subscribed && subStatus !== 'gifted' && subStatus !== 'trial' ? (
            <Button variant="outline" size="sm" className="w-full" onClick={() => openCustomerPortal()}>
              <CreditCard className="w-4 h-4 mr-2" />
              Hantera prenumeration
            </Button>
          ) : !subscribed ? (
            <Button size="sm" className="w-full" onClick={() => setShowUpgrade(true)}>
              <Crown className="w-4 h-4 mr-2" />
              Uppgradera till Premium
            </Button>
          ) : null}
        </motion.div>

        {/* Family Members Management */}
        {family && (
          <FamilyMembers
            familyId={family.id}
            children={children}
            inviteCode={family.invite_code}
            onAddChild={() => setShowAddChild(true)}
            renderChildren={(linkedByChild) => (
              <div className="space-y-3">
            {children.map((child) => {
              const linked = linkedByChild[child.id];
              const childHomework = homework.filter((hw) => hw.child_id === child.id);
              const activeCount = childHomework.filter((hw) => !hw.completed).length;
              const today = format(new Date(), 'yyyy-MM-dd');
              const todayTasks = childHomework.flatMap((hw) =>
                hw.tasks.filter(
                  (t) => t.task_date === today && !t.completed
                )
              );
              
              return (
                <motion.div
                  key={child.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 rounded-2xl bg-card shadow-card"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold text-white"
                      style={{ backgroundColor: child.color }}
                    >
                      {child.name[0]}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{child.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {activeCount} aktiva läxor
                        {child.has_account ? (
                          <span className="ml-2 text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">
                            Konto: {child.username}
                          </span>
                        ) : linked ? (
                          <span className="ml-2 text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">
                            Kopplad: {linked.email}
                          </span>
                        ) : (
                          <button onClick={() => setSelectedChildId(child.id)} className="ml-2 text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-full font-medium">
                            + Lägg till inloggning
                          </button>
                        )}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedChildId(child.id)}
                    >
                      <Settings className="w-5 h-5" />
                    </Button>
                  </div>
                  
                  {todayTasks.length > 0 ? (
                    <div className="p-3 rounded-xl bg-accent/20">
                      <p className="text-sm font-medium">
                        📝 {todayTasks.length} uppgifter idag
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-success/10">
                      <p className="text-sm font-medium text-success">
                        ✓ Allt klart för idag!
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
              </div>
            )}
          />
        )}

        {/* Insights link */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => navigate('/insights')}
          className="w-full p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary/20 flex items-center gap-3 text-left hover:shadow-card transition-shadow"
        >
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold">Insikter</h3>
            <p className="text-sm text-muted-foreground">
              Se mönster: bästa dagar, ämnen och tider
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </motion.button>
        
        {/* Notification Settings */}
        <NotificationSettings />
        
        {/* Install App Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary/20"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Smartphone className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold">Installera Läxhjälp</h3>
              <p className="text-sm text-muted-foreground">
                Lägg till på hemskärmen för snabb åtkomst
              </p>
            </div>
          </div>
          <Button onClick={handleInstall} className="w-full" variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Installera app
          </Button>
        </motion.div>

        {/* Share app */}
        <ShareAppButton />

        {/* Help / contact */}
        <Button variant="outline" className="w-full" onClick={() => setShowHelp(true)}>
          <CircleHelp className="w-4 h-4 mr-2" />
          Har du frågor? Kontakta oss
        </Button>
        <HelpQuestionDialog open={showHelp} onOpenChange={setShowHelp} />

        {/* Update App */}
        <UpdateAppButton />



        
        
        {/* Join another family */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-2xl bg-card shadow-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-bold">Gå med i en annan familj</h3>
              <p className="text-sm text-muted-foreground">
                Använd en inbjudningskod
              </p>
            </div>
          </div>
          <Button 
            onClick={() => navigate('/join-family-start')} 
            className="w-full" 
            variant="outline"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Ange inbjudningskod
          </Button>
        </motion.div>
        
        {/* Account info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-2xl bg-muted"
        >
          <p className="text-sm text-muted-foreground">
            Inloggad som <span className="font-medium text-foreground">{user?.email}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            ✨ Data synkas automatiskt mellan alla enheter
          </p>
          <a
            href="/landing"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary font-medium mt-2 hover:underline"
          >
            <ExternalLink className="w-3 h-3" />
            Om Läxhjälp
          </a>
        </motion.div>
      </main>

      
      
      <AddChild open={showAddChild} onClose={() => setShowAddChild(false)} />
      {(() => {
        const selectedChild = selectedChildId ? children.find(c => c.id === selectedChildId) || null : null;
        return selectedChild ? (
          <ManageChildAccount
            child={selectedChild}
            open={!!selectedChild}
            onClose={() => setSelectedChildId(null)}
            onUpdate={refetch}
          />
        ) : null;
      })()}
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </AppShell>
  );
}
