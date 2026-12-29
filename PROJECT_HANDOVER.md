# Production target

Use https://www.achiumimi.workers.dev. The Worker name is `www` and the account subdomain is `achiumimi`. See [deployment instructions](DEPLOYMENT.md) for the GitHub connection, Vite build variables and redirect checks. The repository change leaves the remote Worker and Supabase settings untouched.

# WEB 1.1 — Working
Baseline: WEB 1.0 (user confirmed local startup). Updated CSS, route titles and basic Open Graph text. Social preview image and canonical URL deferred until public domain exists. No new dependencies. Run npm run dev and npm run build from web. Verify footer at desktop sizes, mobile scrolling, navigation and WhatsApp. Build/browser testing pending in this environment. Next: WEB 1.2 installer and download.

# Achiumimi WEB 1.0
For local development, run `npm ci` in `web`, copy `.env.example` to `.env.local` if missing, then run `npm run dev`. See [Cloudflare Workers deployment](DEPLOYMENT.md) for production settings.

Original prototype CSS and supplied TinyMate.webp retained. Homepage and product page share a component. Confirm asset rights and public contact number before launch.

Validation: dependency installation unavailable in offline environment (ENOTCACHED); TypeScript build and browser testing pending.

# WEB 1.2 — Working
Baseline WEB 1.1 user confirmed done. See DOWNLOAD_RELEASE.md. Installer patch is separate; no desktop application code changed. No actual release URL, Windows build or npm production build verified. Next: test installer and download before account system.

# WEB 1.3 — Working
Apply changed files to current checkout (already has @supabase/supabase-js and lockfile). Keep .env.local private. Run migration once in SQL Editor after checking GitHub integration has not already applied it. Set Authentication URL Configuration Site URL to http://localhost:5173 for development and allow exact redirects http://localhost:5173/account and http://localhost:5173/reset-password. Enable email confirmation. Test email delivery (default SMTP may restrict recipients); configure production SMTP and production redirect URLs before launch. Run npm run build and npm run dev. Test two accounts for profile isolation, logout, reload, reset, and public downloads. Profiles created on first save; no purchases yet. No live DB changes or runtime verification performed.

## WEB 1.3.1 — Account UI
Password visibility SVG, styled sign-out, profile panels and shared display name in navigation. Authentication and database unchanged. User reported password reset restored login. Build and browser validation pending.
