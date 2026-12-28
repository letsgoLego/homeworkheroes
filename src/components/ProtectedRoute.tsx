import type { ReactNode } from "react";
import RedirectTo from '@/components/RedirectTo';
import { useAuth } from "@/contexts/AuthContext";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
    );
  }

  if (!user) {
    return <RedirectTo to="/auth" />;
  }

  return <>{children}</>;
}
