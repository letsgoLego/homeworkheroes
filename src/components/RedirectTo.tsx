import { useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";

/**
 * Sends the visitor to another page once, replacing the current history entry.
 * Used by the route guards: navigating from an effect (instead of on every render)
 * keeps a re-render during the navigation from restarting it.
 */
export default function RedirectTo({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace: true });
  }, [navigate, to]);
  return null;
}
