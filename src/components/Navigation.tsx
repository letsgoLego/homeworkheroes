import { motion } from 'framer-motion';
import { useLocation, Link } from '@/lib/router-compat';
import { Home, Calendar, Plus, Users, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFamily } from '@/hooks/useFamily';

const parentNavItems: NavItem[] = [
  { path: '/', icon: Home, label: 'Idag' },
  { path: '/week', icon: Calendar, label: 'Vecka' },
  { path: '/add', icon: Plus, label: 'Lägg till', isAction: true },
  { path: '/family', icon: Users, label: 'Familj' },
];

const childNavItems: NavItem[] = [
  { path: '/', icon: Home, label: 'Idag' },
  { path: '/week', icon: Calendar, label: 'Vecka' },
  { path: '/add', icon: Plus, label: 'Lägg till', isAction: true },
  { path: '/profile', icon: User, label: 'Profil' },
];

interface NavItem {
  path: string;
  icon: typeof Home;
  label: string;
  isAction?: boolean;
}

export function Navigation() {
  const location = useLocation();
  const { userRole, inboxHomework, activeChildId } = useFamily();
  const navItems = userRole === 'child' ? childNavItems : parentNavItems;
  const inboxCount = inboxHomework.filter(hw => !activeChildId || hw.child_id === activeChildId).length;
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg safe-area-bottom md:bottom-auto md:right-auto md:top-0 md:h-screen md:w-24 md:border-r md:border-t-0 md:safe-area-bottom">
      <div className="flex items-center justify-around px-4 py-2 md:h-full md:flex-col md:justify-center md:gap-3 md:px-2 md:py-6">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          if (item.isAction) {
            return (
              <Link key={item.path} to={item.path} className="md:w-full" aria-label="Lägg till ny läxa">
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="relative -mt-6 md:mt-0 md:flex md:justify-center"
                >
                  <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-glow-primary">
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                </motion.div>
              </Link>
            );
          }
          
          return (
              <Link key={item.path} to={item.path} className="md:w-full">
              <motion.div
                whileTap={{ scale: 0.95 }}
                className={cn(
                  'relative flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors md:w-full md:px-2 md:py-3',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                <div className="relative">
                  <Icon className="w-6 h-6" />
                  {item.path === '/' && inboxCount > 0 && (
                    <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-warning text-[10px] font-bold text-warning-foreground flex items-center justify-center">
                      {inboxCount}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-1 w-1 h-1 rounded-full bg-primary"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
