import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "@/pages/AuthPage";
import PublicRoute from "@/components/PublicRoute";

export const Route = createFileRoute("/auth")({
  component: () => (
    <PublicRoute>
      <AuthPage />
    </PublicRoute>
  ),
});
