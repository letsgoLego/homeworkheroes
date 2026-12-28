
- Marketing/bulk email (e.g. the Premium offer) goes through the Resend connector from a separate subdomain, never through the app-email helper — protects app-email deliverability.
- AI homework entry goes through the `homework-assistant` edge function (server-held key, strict JSON card); the browser only does free speech-to-text and image downscaling — keeps AI keys and prompts server-side and costs low.
- Child password-free sign-in goes through the `child-login-link` edge function (single-use hashed token → magic-link token hash verified on /koppla) — no child passwords to share.
- The weekly parent digest is sent by `send-weekly-digest` via the Resend connector from hej.laxhjalp.app with its own opt-out (`digest_preferences`), never via the app-email helper — it is a recurring list send.
- Billing looks up the Stripe customer by account id in `stripe_customers` (service-role only), never by email, and paid-status columns on `families` are written only by server code — an email claim or a direct table write must never grant Premium.
- The web app runs on TanStack Start: one file per page under `src/routes/` wrapping the page components in `src/pages/`, with route guards (`ProtectedRoute`, `PublicRoute`, `ParentRouteGuard`, `AdminRouteGuard`) applied in the route file — the mobile app can only be added beside this stack.
- Backend logic that the phone app must also reach stays in Supabase edge functions, not TanStack server functions — a server function is only reachable from the web app.
- Scripts that change the page (AdSense) load after the page has started (`useAdSense`), never from `head()` in `src/routes/__root.tsx`; pages render on the server, so browser storage is read in effects — otherwise the page fails to start.
