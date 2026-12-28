import { createFileRoute } from "@tanstack/react-router";
import SkolstartRutinerPage from "@/pages/seo/SkolstartRutinerPage";

export const Route = createFileRoute("/tips/skolstart-rutiner")({
  component: SkolstartRutinerPage,
});
