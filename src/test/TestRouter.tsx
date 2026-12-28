import type { ReactElement } from "react";
import { render, waitFor } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";

/**
 * Renders `ui` inside an in-memory router so components that use links and
 * navigation can be tested without the real route tree. The router mounts
 * asynchronously, so this resolves once the page is on screen.
 */
export async function renderInRouter(ui: ReactElement, path = "/") {
  const rootRoute = createRootRoute({ component: () => ui });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: [path] }),
    defaultPendingMinMs: 0,
  });
  await router.load();
  const result = render(<RouterProvider router={router as never} />);
  await waitFor(() => {
    if (!result.container.firstChild) throw new Error("router has not rendered yet");
  });
  return result;
}
