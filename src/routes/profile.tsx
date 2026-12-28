import { createFileRoute } from "@tanstack/react-router";
import ChildProfilePage from "@/pages/ChildProfilePage";
import ProtectedRoute from "@/components/ProtectedRoute";

export const Route = createFileRoute("/profile")({
  component: () => (
    <ProtectedRoute>
      <ChildProfilePage />
    </ProtectedRoute>
  ),
});
