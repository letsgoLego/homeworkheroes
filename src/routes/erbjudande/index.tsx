import { createFileRoute } from "@tanstack/react-router";
import PremiumOfferPage from "@/pages/PremiumOfferPage";

export const Route = createFileRoute("/erbjudande/")({
  component: PremiumOfferPage,
});
