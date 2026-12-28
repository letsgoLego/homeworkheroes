import { createFileRoute } from "@tanstack/react-router";
import JoinFamilyPage from "@/pages/JoinFamilyPage";
import ProtectedRoute from "@/components/ProtectedRoute";

export const Route = createFileRoute("/join-family")({
  component: () => (
    <ProtectedRoute>
      <JoinFamilyPage />
    </ProtectedRoute>
  ),
});
