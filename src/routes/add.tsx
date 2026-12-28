import { createFileRoute } from "@tanstack/react-router";
import AddPage from "@/pages/AddPage";
import ProtectedRoute from "@/components/ProtectedRoute";

export const Route = createFileRoute("/add")({
  component: () => (
    <ProtectedRoute>
      <AddPage />
    </ProtectedRoute>
  ),
});
