import { createFileRoute } from "@tanstack/react-router";
import TipsIndexPage from "@/pages/seo/TipsIndexPage";

export const Route = createFileRoute("/tips/")({
  component: TipsIndexPage,
});
