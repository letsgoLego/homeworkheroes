import { createFileRoute } from "@tanstack/react-router";
import WeekPage from "@/pages/WeekPage";
import ProtectedRoute from "@/components/ProtectedRoute";

export const Route = createFileRoute("/week")({
  component: () => (
    <ProtectedRoute>
      <WeekPage />
    </ProtectedRoute>
  ),
});
