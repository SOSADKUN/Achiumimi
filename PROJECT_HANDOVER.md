# WEB 1.1 — Working
Baseline: WEB 1.0 (user confirmed local startup). Updated CSS, route titles and basic Open Graph text. Social preview image and canonical URL deferred until public domain exists. No new dependencies. Run npm run dev and npm run build from web. Verify footer at desktop sizes, mobile scrolling, navigation and WhatsApp. Build/browser testing pending in this environment. Next: WEB 1.2 installer and download.

# Achiumimi WEB 1.0
Independent website project. Extract beside TinyMate, not inside its C# source. Install Node.js LTS (22 or newer recommended), open a terminal in `web`, run `npm install`, then `npm run dev`. Open the localhost URL printed by Vite. For production run `npm run build`; deploy `web/dist` to Cloudflare Pages. Git deployment: root directory `web`, build command `npm run build`, output `dist`. SPA redirects included. Copy `.env.example` to `.env.local` and set the public HTTPS installer URL only when a verified release is available; rebuild after changing it. No secret keys in VITE variables. No email, payment, accounts, domain or real installer yet. Original prototype CSS and supplied Idle.webp retained. Homepage and product page share a component; product catalog supports future entries. Confirm asset rights and public contact number before launch.

Validation: dependency installation unavailable in offline environment (ENOTCACHED); TypeScript build and browser testing pending.

# WEB 1.2 — Working
Baseline WEB 1.1 user confirmed done. See DOWNLOAD_RELEASE.md. Installer patch is separate; no desktop application code changed. No actual release URL, Windows build or npm production build verified. Next: test installer and download before account system.
