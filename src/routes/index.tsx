import { createFileRoute } from "@tanstack/react-router";
import HomeRoute from "@/components/HomeRoute";

export const Route = createFileRoute("/")({
  component: () => <HomeRoute />,
});
