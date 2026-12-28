import { createFileRoute } from "@tanstack/react-router";
import FamilyPage from "@/pages/FamilyPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import ParentRouteGuard from "@/components/ParentRouteGuard";

export const Route = createFileRoute("/family")({
  component: () => (
    <ProtectedRoute>
      <ParentRouteGuard>
        <FamilyPage />
      </ParentRouteGuard>
    </ProtectedRoute>
  ),
});
