import { createFileRoute } from "@tanstack/react-router";
import SomnOchSkolarbetePage from "@/pages/seo/SomnOchSkolarbetePage";

export const Route = createFileRoute("/tips/somn-och-skolarbete")({
  component: SomnOchSkolarbetePage,
});
