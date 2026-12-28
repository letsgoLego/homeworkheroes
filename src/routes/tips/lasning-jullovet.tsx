import { createFileRoute } from "@tanstack/react-router";
import LasningJullovetPage from "@/pages/seo/LasningJullovetPage";

export const Route = createFileRoute("/tips/lasning-jullovet")({
  component: LasningJullovetPage,
});
