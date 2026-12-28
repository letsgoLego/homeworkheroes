import { createFileRoute } from "@tanstack/react-router";
import ChildLoginPage from "@/pages/ChildLoginPage";
import PublicRoute from "@/components/PublicRoute";

export const Route = createFileRoute("/child-login")({
  component: () => (
    <PublicRoute>
      <ChildLoginPage />
    </PublicRoute>
  ),
});
