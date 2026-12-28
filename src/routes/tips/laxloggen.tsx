import { createFileRoute } from "@tanstack/react-router";
import LaxloggenPage from "@/pages/seo/LaxloggenPage";

export const Route = createFileRoute("/tips/laxloggen")({
  component: LaxloggenPage,
});
