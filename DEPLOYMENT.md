# Achiumimi on Cloudflare Workers Static Assets

## Manual release

For manual-only releases, keep Git integration disconnected. Connecting Git can start a deployment and subsequent pushes can publish automatically. From the intended commit on `main`, open `web`, run `npm ci`, and supply the public build values below in `.env.local`. Run these checks before publishing.

```sh
npm run build
npx wrangler deploy --dry-run
npx wrangler dev --local
```

Open each path directly and refresh it. Check that scripts, styles and images load on each page. Account access depends on session state and recovery requires a valid link.

`/`, `/products`, `/tinymate`, `/login`, `/register`, `/account`, `/forgot-password`, `/reset-password`

Stop the local server. Only when ready to publish, run `npx wrangler deploy` from `web`.

## GitHub dashboard setup

When ready for Git deployments, open Workers & Pages → Create application → Import a repository. For an existing Worker, use Settings → Build. Choose Workers and connect GitHub.

| Setting | Value |
| --- | --- |
| Repository | `SOSADKUN/Achiumimi` |
| Worker name | `achiumimi` |
| Production branch | `main` |
| Root directory | `web` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Non-production branch builds | Disabled |

Workers reads `./dist`, compatibility date `2026-06-01` and `single-page-application` fallback from `web/wrangler.jsonc`. Leave any Pages output directory unset. No Worker script or paid add-on is required.

## Public build values

Set these before the first build under Settings → Build → Build variables and secrets. Runtime variables alone cannot configure a compiled Vite bundle. Rebuild after changes.

- `VITE_SUPABASE_URL` — existing Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — existing public client key
- `VITE_TINYMATE_DOWNLOAD_URL` — verified HTTPS installer URL, or leave empty until available

Vite embeds these values in public JavaScript. Never use a service-role key, private token or password. Keep local environment files out of Git.

In Supabase Authentication → URL Configuration, verify the production Site URL and allow the exact production origin followed by `/account` for signup confirmation and `/reset-password` for recovery. Preserve existing local URLs. Check both email flows after deployment.

See [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and [SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/).
