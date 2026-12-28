import { createFileRoute } from "@tanstack/react-router";
import JoinFamilyStartPage from "@/pages/JoinFamilyStartPage";

export const Route = createFileRoute("/join-family-start")({
  component: JoinFamilyStartPage,
});
