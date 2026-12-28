import { createFileRoute } from "@tanstack/react-router";
import ChildLinkRedeemPage from "@/pages/ChildLinkRedeemPage";

export const Route = createFileRoute("/koppla")({
  component: ChildLinkRedeemPage,
});
