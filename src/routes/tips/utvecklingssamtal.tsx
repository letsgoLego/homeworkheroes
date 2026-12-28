import { createFileRoute } from "@tanstack/react-router";
import UtvecklingssamtalPage from "@/pages/seo/UtvecklingssamtalPage";

export const Route = createFileRoute("/tips/utvecklingssamtal")({
  component: UtvecklingssamtalPage,
});
