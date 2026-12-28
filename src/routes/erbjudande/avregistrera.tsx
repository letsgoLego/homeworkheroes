import { createFileRoute } from "@tanstack/react-router";
import { PremiumOfferUnsubscribePage } from "@/pages/PremiumOfferPage";

export const Route = createFileRoute("/erbjudande/avregistrera")({
  component: PremiumOfferUnsubscribePage,
});
