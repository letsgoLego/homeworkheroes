import { useEffect } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  redirect,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";
import { PendingInviteHandler } from "@/components/PendingInviteHandler";
import { OfflineBanner } from "@/components/OfflineBanner";
import SeoNoIndex from "@/components/SeoNoIndex";
import CookieBanner from "@/components/CookieBanner";
import AppErrorBoundary from "@/components/AppErrorBoundary";
import NotFound from "@/pages/NotFound";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import appCss from "../styles.css?url";

const SITE_TITLE = "Läxhjälp – appen där familjen planerar läxor och prov";
const SITE_DESCRIPTION =
  "Läxhjälp är en app för familjen: prata in eller fota läxan så läggs korta pluggpass ut över veckan. Påminnelser och full insyn för föräldrar. Gratis att börja.";
const SOCIAL_DESCRIPTION =
  "Prata in eller fota läxan så läggs korta pluggpass ut över veckan. Barnet ser vad som ska göras i dag, du som förälder ser hur det går.";

// Old addresses that used to redirect to the start page.
const LEGACY_HOME_PATHS = new Set(["/landing", "/index", "/index.html"]);

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Läxhjälp",
  url: "https://laxhjalp.app",
  logo: "https://laxhjalp.app/pwa-512x512.png",
  email: "hello@laxhjalp.app",
};

// Pages that describe themselves with <Helmet> (title, description, social tags).
// The site-wide defaults are left out there, so each page has exactly one of each.
function pageSetsOwnMeta(pathname: string): "full" | "title" | "none" {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/tips" || path.startsWith("/tips/")) return "full";
  if (path === "/om-oss" || path === "/privacy" || path === "/terms")
    return "full";
  if (path === "/unsubscribe") return "title";
  return "none";
}

function defaultPageMeta(pathname: string) {
  const own = pageSetsOwnMeta(pathname);
  if (own === "full") return [];
  const rest = [
    { name: "description", content: SITE_DESCRIPTION },
    { property: "og:title", content: SITE_TITLE },
    { property: "og:description", content: SOCIAL_DESCRIPTION },
    { property: "og:url", content: "https://laxhjalp.app/" },
    { property: "og:type", content: "website" },
    { name: "twitter:title", content: SITE_TITLE },
    { name: "twitter:description", content: SOCIAL_DESCRIPTION },
  ];
  return own === "title" ? rest : [{ title: SITE_TITLE }, ...rest];
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    beforeLoad: ({ location }) => {
      if (LEGACY_HOME_PATHS.has(location.pathname)) {
        throw redirect({ to: "/", replace: true });
      }
    },
    head: ({ matches }) => {
      const pathname = matches[matches.length - 1]?.pathname ?? "/";
      return {
        meta: [
          { charSet: "utf-8" },
          {
            name: "viewport",
            content:
              "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover",
          },
          {
            name: "google-site-verification",
            content: "mrVdPJgWkZj9pVAftrAbfx-u6kGpPRacCo5BPWkGUsQ",
          },
          {
            name: "google-site-verification",
            content: "y2WvScdg-ZHP54-4nfr6l03XSklUpq7CNbINquRtGAU",
          },
          {
            name: "google-site-verification",
            content: "5MZnYjrH5t9UpmyG0PAm_8Nua8HOmhMCoAk5C0GG204",
          },
          // AdSense site verification. The ad script itself is loaded by useAdSense on the
          // guide pages after the page has started: loading it from here lets it change the
          // page before React has taken over, which breaks the page start.
          {
            name: "google-adsense-account",
            content: "ca-pub-8522260330728102",
          },
          { name: "theme-color", content: "#2eb8a6" },
          { name: "apple-mobile-web-app-capable", content: "yes" },
          { name: "apple-mobile-web-app-status-bar-style", content: "default" },
          { name: "apple-mobile-web-app-title", content: "Läxhjälp" },
          { property: "og:site_name", content: "Läxhjälp" },
          {
            property: "og:image",
            content: "https://laxhjalp.app/og-image.png",
          },
          { property: "og:locale", content: "sv_SE" },
          { name: "twitter:card", content: "summary_large_image" },
          {
            name: "twitter:image",
            content: "https://laxhjalp.app/og-image.png",
          },
          ...defaultPageMeta(pathname),
        ],
        links: [
          { rel: "stylesheet", href: appCss },
          { rel: "preconnect", href: "https://fonts.googleapis.com" },
          {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossOrigin: "anonymous",
          },
          {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap",
          },
          { rel: "manifest", href: "/manifest.webmanifest" },
          {
            rel: "icon",
            type: "image/png",
            sizes: "180x180",
            href: "/favicon.png",
          },
          {
            rel: "apple-touch-icon",
            sizes: "180x180",
            href: "/apple-touch-icon.png",
          },
        ],
        scripts: [
          {
            src: "https://www.googletagmanager.com/gtag/js?id=G-02P90ZJSNH",
            async: true,
          },
        ],
      };
    },
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFound,
    errorComponent: RootError,
  },
);

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // ported from main.tsx: send visitors on the published Lovable domain or the www
  // subdomain to laxhjalp.app. Skipped in iframes and previews so the editor keeps working.
  useEffect(() => {
    let inFrame: boolean;
    try {
      inFrame = window.self !== window.top;
    } catch {
      inFrame = true;
    }
    const host = window.location.hostname;
    if (
      inFrame ||
      host.includes("id-preview--") ||
      host.includes("lovableproject.com")
    )
      return;
    if (host === "homeworkheroes.lovable.app" || host === "www.laxhjalp.app") {
      window.location.replace(
        "https://laxhjalp.app" +
          window.location.pathname +
          window.location.search +
          window.location.hash,
      );
    }
  }, []);

  // ported from index.html: Google Analytics setup (the gtag.js file itself loads from head()).
  useEffect(() => {
    const w = window as unknown as {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    if (w.gtag) return;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
      // gtag.js expects the raw arguments object, not an array copy.
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("js", new Date());
    w.gtag("config", "G-02P90ZJSNH");
  }, []);

  // ported from main.tsx: a new release replaced cached app files — reload once
  // instead of showing a broken page.
  useEffect(() => {
    const onPreloadError = () => {
      if (!sessionStorage.getItem("laxhjalp_chunk_reload")) {
        sessionStorage.setItem("laxhjalp_chunk_reload", "1");
        window.location.reload();
      }
    };
    window.addEventListener("vite:preloadError", onPreloadError);
    const timer = window.setTimeout(
      () => sessionStorage.removeItem("laxhjalp_chunk_reload"),
      10000,
    );
    return () => {
      window.removeEventListener("vite:preloadError", onPreloadError);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <HelmetProvider>
      <AppErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <AuthProvider>
              <SubscriptionProvider>
                {/* Organisation details for search engines. Kept in the page body: inline
                    scripts in head() do not survive hydration next to the ad/analytics tags. */}
                <script
                  type="application/ld+json"
                  dangerouslySetInnerHTML={{
                    __html: JSON.stringify(ORGANIZATION_JSON_LD),
                  }}
                />
                <OfflineBanner />
                <SeoNoIndex />
                <PendingInviteHandler />
                <Outlet />
                <CookieBanner />
              </SubscriptionProvider>
            </AuthProvider>
          </TooltipProvider>
        </QueryClientProvider>
      </AppErrorBoundary>
    </HelmetProvider>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div className="max-w-sm">
        <div className="text-5xl">📚</div>
        <h1 className="mt-4 text-2xl font-extrabold text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-muted-foreground">
          Något gick fel när sidan skulle visas.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground"
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-xl border border-border px-5 py-3 font-semibold text-foreground"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}
