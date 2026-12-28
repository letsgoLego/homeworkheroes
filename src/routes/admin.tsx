import { createFileRoute } from "@tanstack/react-router";
import AdminPage from "@/pages/AdminPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRouteGuard from "@/components/AdminRouteGuard";

export const Route = createFileRoute("/admin")({
  component: () => (
    <ProtectedRoute>
      <AdminRouteGuard>
        <AdminPage />
      </AdminRouteGuard>
    </ProtectedRoute>
  ),
});
