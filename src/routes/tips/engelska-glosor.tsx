import { createFileRoute } from "@tanstack/react-router";
import EngelskaGlosorPage from "@/pages/seo/EngelskaGlosorPage";

export const Route = createFileRoute("/tips/engelska-glosor")({
  component: EngelskaGlosorPage,
});
