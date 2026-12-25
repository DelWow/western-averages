# Western Averages

Browse Western University course averages and SQCT grades by subject. Students
can submit their own averages, which the app labels as unverified.

## Local setup

Use Node.js 24. Copy [the environment template](.env.example) to `.env.local`
if you don't already have one. Set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY` for a development project. Leave `REDIS_URL`
empty unless you have a Redis instance.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For submissions, also configure
[Turnstile](#cloudflare-turnstile) and the server secrets below.

## Testing

Run `npm test` for the automated checks. The [Western Averages bug bash](docs/BUG_BASH.md)
includes a smoke run, synthetic test data and a full regression checklist.

## Deploy on Netlify

1. Check the [database rollout order](docs/SECURITY.md#required-rollout-order)
   before deploying to an existing site.
2. Import the Git repository in [Netlify](https://app.netlify.com/) or run
   `netlify login` and `netlify init` with the Netlify CLI.
   [netlify.toml](netlify.toml) sets Node.js 24, the Next.js plugin, and
   `npm run build`. Use `.next` as the publish directory.
3. Set the production values in **Site settings > Environment variables** or
   use `netlify env:set`. See [the environment template](.env.example) for
   the full list. Keep `TRUST_PROXY_HEADERS` disabled on Netlify.
4. Deploy through the dashboard or run `netlify deploy --prod`. Check the
   build log and follow the [verification steps](docs/SECURITY.md#verification).

Only expose the Supabase URL, anonymous key, Turnstile site key, and public
analytics IDs to the browser. Never prefix `SUPABASE_SERVICE_ROLE_KEY`,
`TURNSTILE_SECRET`, `REDIS_URL`, or `ABUSE_PREVENTION_SECRET` with `NEXT_PUBLIC_`.
Use an independent random value of at least 32 characters for
`ABUSE_PREVENTION_SECRET`.

## Cloudflare Turnstile

1. Create a widget in the [Cloudflare dashboard](https://dash.cloudflare.com/).
   In **Hostname Management**, add `westernaverages.xyz`. Add
   `westernaverages.netlify.app` only if you serve submissions there.
2. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET` for the same widget.
   The form displays the widget and `/api/averages` verifies the token.
3. List exact hostnames in `TURNSTILE_ALLOWED_HOSTNAMES` and exact browser
   origins in `ALLOWED_ORIGINS`. Separate entries with commas. Avoid wildcards.

For local development, use Cloudflare's test keys or a separate widget restricted
to `localhost`. Keep localhost off the production widget and allowlist.

If the widget is missing, check the browser console and Netlify variables.
Error `110200` indicates a hostname mismatch. Check the widget's hostname list
even if the widget appears. Allow a few minutes for changes to take effect.

## Course catalog cache

The home and subject pages load the public course catalog through
`/api/courses`. The route uses Redis cache-aside with a versioned key, a
configurable TTL, malformed-entry recovery, and a short distributed lock to
limit cache stampedes. Responses include `X-Catalog-Cache: HIT`, `MISS`, or
`BYPASS` for verification.

Set the server-only `REDIS_URL` to a `redis://` or `rediss://` URL.
`COURSE_CATALOG_CACHE_TTL_SECONDS` defaults to 3600 seconds and accepts
values between 60 and 86400. If Redis is unconfigured, fails to connect,
or times out, the route reads from Supabase.

## Analytics

The app uses Google Analytics 4 and Microsoft Clarity in production. See
[docs/ANALYTICS.md](docs/ANALYTICS.md) for configuration and verification instructions. The legacy
first-party visit counter has been removed.

Application data is also modeled by a privacy-safe dbt project for portfolio
analytics and Tableau. It creates tested aggregates for submission volume,
course grade quality, and department summaries without exposing individual
submissions. See [docs/DBT_ANALYTICS.md](docs/DBT_ANALYTICS.md) for local setup, production permissions,
and dashboard guidance.

For an existing production site, apply all Supabase migrations in timestamp
order. Migration `20260824000000` removes the legacy first-party analytics
tables and their stored visit identifiers.

## Automated Supabase migrations

GitHub Actions applies new files under `supabase/migrations/` to production when
they are merged or pushed to `main`. The workflow can also be started manually
from **Actions → Apply Supabase migrations → Run workflow**.

In the GitHub repository, create a `production` environment under **Settings →
Environments**, then add these environment secrets:

- `SUPABASE_ACCESS_TOKEN`: a personal access token from the Supabase account
  settings
- `SUPABASE_DB_PASSWORD`: the production project's database password
- `SUPABASE_PROJECT_ID`: the project reference shown in the Supabase dashboard
  URL, such as `abcdefghijklmnopqrst`

The workflow previews pending migrations before applying them and serializes
runs so two production migration jobs cannot execute concurrently. Do not edit
the production schema directly after adopting this workflow. Commit every
schema change as a new timestamped migration instead.

If the existing migrations were previously applied through the Supabase SQL
editor, align the remote migration history once before enabling the workflow.
Use `supabase migration list` and `supabase migration repair` from a linked local
checkout. Do not mark a migration as applied unless its SQL changes are already
present in production.

See [docs/SECURITY.md](docs/SECURITY.md) for the required deployment order and verification steps.

## Docker

Use Node.js 24. Pass the configured `NEXT_PUBLIC_*` values as build arguments and inject every
server-only secret (`SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET`, and
`ABUSE_PREVENTION_SECRET`) only when the container runs.
Also inject `ALLOWED_ORIGINS` and `TURNSTILE_ALLOWED_HOSTNAMES`. A Docker deploy
must sit behind a trusted reverse proxy that discards inbound
`X-Forwarded-For`, writes the canonical client address, and sets
`TRUST_PROXY_HEADERS=true`. Otherwise, protected POST endpoints fail closed.
