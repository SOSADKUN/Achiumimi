# Unreleased — Cloudflare Workers Static Assets
- Changed the configured Worker name from `achiumimi` to `www` and enabled `workers_dev` for https://www.achiumimi.workers.dev. Updated GitHub build and handover instructions.
- Removed the legacy Pages rewrite so Workers handles React Router navigation.
- Documented GitHub builds, public Vite variables and Supabase redirect URLs. Excluded Wrangler state and local development credentials from Git.
- Verified the production build, Wrangler dry run and local navigation responses for all eight routes.

# WEB 1.3 — Account System (working)
- Supabase email authentication, session, password recovery, account profile and own-row RLS migration.
- Existing download and product pages retained. No payment or license changes.

# WEB 1.1 — Homepage & Product UI
- Responsive viewport layout, compact footer, product card refinement, page titles and basic social metadata. Existing artwork and download behavior retained.
- No payment, domain or desktop changes.

# Changelog

## WEB 1.0
- React/TypeScript/Vite foundation, Tailwind configured, shared layout, Home, Products, TinyMate routes, original mascot, WhatsApp footer and download placeholder.
- No changes to TinyMate desktop source.

## WEB 1.2 — Download configuration
Validated HTTPS installer URL and documented binary release workflow. Existing UI unchanged. No public release configured.

## WEB 1.3.1 — Account UI
Password visibility SVG, styled sign-out, profile panels and shared display name in navigation. Authentication and database unchanged. User reported password reset restored login. Build and browser validation pending.
