import { createFileRoute } from "@tanstack/react-router";
import VeckoplaneringFamiljPage from "@/pages/seo/VeckoplaneringFamiljPage";

export const Route = createFileRoute("/tips/veckoplanering-familj")({
  component: VeckoplaneringFamiljPage,
});
