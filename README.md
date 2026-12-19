# CampusLoop

![CampusLoop workflow schematic, not a UI screenshot](docs/portfolio-architecture.svg)

[Engineering case study](docs/PORTFOLIO-CASE-STUDY.md) · [Local instructions](#run-locally)

This is a source snapshot, not a production release. A previous production build reported a nullable description type error in the event editor. No payment, data, account, or registration flows were run for this docs update.

**A campus community platform prototype by Prince Kumar.**

CampusLoop brings campus events, opportunities, student profiles and project discovery into one workspace. This repository is a private source snapshot, not a deployed or university-endorsed service.

## What is included

| Area | Implementation |
| --- | --- |
| Student experience | Landing page, dashboard, profiles, opportunities and projects |
| Events | Event browse and registration flows, plus an admin editing interface |
| Integrations | Supabase authentication/data, optional AI helpers and opt-in billing routes |
| Data setup | Schema scripts in [supabase/](supabase/); no production data or admin assignment scripts |

## Run locally

Requires Node.js and npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000. To test authentication and data in a sandbox, configure the appropriate Supabase values in the local environment and review the SQL scripts before applying them to your test database. Never commit the local environment file. Leave payments disabled unless using an isolated test setup. Cloudflare and billing credentials are optional for basic UI browsing and are not supplied.

## Source map

- [app/](app/) - Next.js routes, components and API handlers
- [lib/](lib/) - Supabase clients and subscription helpers
- [supabase/](supabase/) - schema and database logic
- [public/](public/) - static assets

No database exports, real accounts, machine-local config, old Git history, credentials or generated build files are included.
