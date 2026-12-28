import { createFileRoute } from "@tanstack/react-router";
import LaxplaneringTipsPage from "@/pages/seo/LaxplaneringTipsPage";

export const Route = createFileRoute("/tips/laxplanering")({
  component: LaxplaneringTipsPage,
});
