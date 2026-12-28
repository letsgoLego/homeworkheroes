import { useAuth } from "@/contexts/AuthContext";
import TodayPage from "@/pages/TodayPage";
import LandingPage from "@/pages/LandingPage";

export default function HomeRoute() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
    );
  }
  return user ? <TodayPage /> : <LandingPage />;
}
