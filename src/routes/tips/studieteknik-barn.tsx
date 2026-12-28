import { createFileRoute } from "@tanstack/react-router";
import StudieteknikBarnPage from "@/pages/seo/StudieteknikBarnPage";

export const Route = createFileRoute("/tips/studieteknik-barn")({
  component: StudieteknikBarnPage,
});
