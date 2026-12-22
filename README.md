# Plotkit

**Turn a spreadsheet into a chart worth sharing.** Plotkit is a free, open-source chart maker: paste or import your data, design a bar, line, area, pie or donut chart, then download it or embed it live on any website.

[Use it at plotkit.fakhyy.com](https://plotkit.fakhyy.com) · [Self-host it](#self-hosting) · [MIT license](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.png">
  <img alt="The Plotkit editor: a data table on the left, a bar chart of monthly revenue and expenses in the middle, and customization settings on the right." src="docs/screenshot-light.png">
</picture>

## Features

- **Import:** CSV/TSV files up to 400 KB, or cells pasted from Excel, Google Sheets or Numbers. Up to 1,000 rows and 10 series, with errors pointed out by row and column.
- **Five chart types:** bar, line, area, pie and donut. Switch at any time without losing data or styling.
- **Design:** palettes or custom colors, fonts, axes, legend, tooltips, number formats, light, dark or transparent backgrounds. Every change can be undone.
- **Export:** PNG and JPEG at twice the size, SVG, CSV, or copy the image to the clipboard.
- **Publish and embed:** a public page and a one-line `<iframe>`. Saved edits show up everywhere the chart is embedded. Unpublish to turn links off.
- **Dashboard:** search, duplicate, publish and delete your charts, with view counts.
- **Accounts:** email and password, plus optional Google and GitHub sign-in and password reset by email.

No analytics provider, tracking or external fonts.

## Self-hosting

You need [Docker](https://docs.docker.com/get-docker/) with Compose.

```bash
git clone https://github.com/fakhyy/plotkit.git
cd plotkit
cp .env.example .env
```

In `.env`, set at least these:

| Variable | Value |
| --- | --- |
| `POSTGRES_PASSWORD` | A URL-safe password, e.g. `openssl rand -hex 24` |
| `BETTER_AUTH_SECRET` | 32+ characters, e.g. `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | The public URL of your instance, e.g. `https://charts.example.com` |
| `VITE_SITE_URL` | Usually the same as `BETTER_AUTH_URL` |

Then start it:

```bash
docker compose up -d
```

This starts PostgreSQL, applies the database migrations and serves Plotkit on port 3000 (change it with `APP_PORT`). Put it behind a reverse proxy with HTTPS, such as Caddy, nginx or Traefik, for public use.

**Create your account first.** By default only the first account can sign up, so a public instance isn't open to strangers. To let anyone register, set `MULTI_USER=true` and run `docker compose up -d` again.

**Updating:**

```bash
git pull
docker compose up -d --build
```

`VITE_SITE_URL` is built into the page bundle, so rebuild with `--build` after changing it. Other settings only need `docker compose up -d`.

### Configuration

Every option is described in [`.env.example`](.env.example).

| Variable | Required | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` | Yes | Sessions and sign-in |
| `VITE_SITE_URL` | Yes | Canonical URLs, social cards, embed code and the sitemap |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Docker | The bundled database |
| `MULTI_USER` | No | `true` lets anyone sign up; default `false` (first account only) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No | "Continue with Google"; redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google` |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | No | "Continue with GitHub"; callback URL `<BETTER_AUTH_URL>/api/auth/callback/github` |
| `RESEND_API_KEY`, `EMAIL_FROM` | No | Password reset emails via [Resend](https://resend.com); without them the reset pages are hidden |

### Without Docker

Plotkit is a single Node application backed by PostgreSQL (17 is what the Docker setup uses).

```bash
export NODE_ENV=production DATABASE_URL=postgres://…   # plus the variables above
bun install      # also creates or updates the database tables (see below)
bun run build
bun run start
```

With `NODE_ENV=production` and `DATABASE_URL` set, `bun install` runs `drizzle-kit push` afterwards, so each deploy brings the tables in line with `src/db/schema.ts`. Set `SKIP_DB_PUSH=1` to turn this off. If a change would drop data, `drizzle-kit` asks for confirmation, so run `bun run db:push` yourself for those.

### Operations

- Health check: `GET /api/health` returns `{"ok":true}`.
- Back up the `db-data` volume, or run `pg_dump` against it.
- Public pages are rate limited per IP in memory, per process. Add a limiter at your proxy if you run more than one instance.

## Development

Requirements: [Bun](https://bun.sh) and Docker.

```bash
bun install
cp .env.example .env.local   # the dev defaults work with the database below
bun run db:up                # PostgreSQL in Docker (docker-compose.dev.yml)
bun run db:migrate
bun run dev                  # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `bun run dev` | Dev server on port 3000 |
| `bun run build` / `bun run start` | Production build and server |
| `bun run test` | Unit tests |
| `bun run check` | Biome lint and format check |
| `bun run db:generate` | Create a migration after changing `src/db/schemas` |
| `bun run db:migrate` | Apply migrations |
| `bun run db:studio` | Browse the database |

Built with [TanStack Start](https://tanstack.com/start), [Better Auth](https://better-auth.com), [Drizzle](https://orm.drizzle.team), [ECharts](https://echarts.apache.org) and [coss UI](https://coss.com/ui).

### Project layout

- `src/routes`: pages and API routes (`/`, `/editor`, `/dashboard`, `/chart/$id`, `/embed/$id`, auth pages)
- `src/components/pages`: page components; `src/components/widgets`: shared pieces; `src/components/ui`: coss UI
- `src/lib`: chart model, rendering and export, server functions (`*.functions.ts`) and server-only code (`*.server.ts`)
- `src/db`: Drizzle schema; `drizzle/`: SQL migrations

## Contributing

Issues and pull requests are welcome. Please run `bun run check` and `bun run test` before opening a pull request.

## License

[MIT](LICENSE)
