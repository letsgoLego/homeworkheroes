import { createFileRoute } from "@tanstack/react-router";
import InsightsPage from "@/pages/InsightsPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import ParentRouteGuard from "@/components/ParentRouteGuard";

export const Route = createFileRoute("/insights")({
  component: () => (
    <ProtectedRoute>
      <ParentRouteGuard>
        <InsightsPage />
      </ParentRouteGuard>
    </ProtectedRoute>
  ),
});
