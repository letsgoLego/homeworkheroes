import { repairWebPush } from '@/lib/pushWorker';
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useLocation } from '@/lib/router-compat';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Log actual sign-ins (SIGNED_IN = real login, not session restore)
        if (event === 'SIGNED_IN' && session?.user) {
          const s = session.user;
          setTimeout(() => {
            supabase.from('login_events').insert({
              user_id: s.id,
              email: s.email ?? null,
            }).then(({ error }) => {
              if (error) console.warn('[Auth] login_events insert failed:', error.message);
            });
          }, 0);
        }

        // Only redirect on explicit sign out — ignore transient token refresh failures
        // so users aren't kicked out during temporary network issues.
        if (event === 'SIGNED_OUT') {
          // Remember last child username to make re-login fast
          navigate('/auth');
        }
      }
    );
    
    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Re-check session when app returns to foreground (PWA returning from background)
    // iOS Safari often suspends timers, so the auto-refresh may not have fired.
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        supabase.auth.getSession().then(({ data: { session: s }, error }) => {
          if (s) {
            setSession(s);
            setUser(s.user);
          }
          // If refresh fails silently, try an explicit refresh before giving up
          if (!s && !error) {
            supabase.auth.refreshSession();
          }
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);
    
    return () => {
      subscription.unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
    };
  }, [navigate]);
  
  const signOut = async () => {
    await supabase.auth.signOut();
  };
  
  // Stable value: consumers re-render only when the sign-in state changes.
  // Keep already-enabled web notifications alive on every signed-in visit.
  const userId = user?.id;
  useEffect(() => {
    if (userId) void repairWebPush(userId);
  }, [userId]);

  const value = useMemo(() => ({ user, session, loading, signOut }), [user, session, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
