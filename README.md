# CampusLoop

A campus community platform prototype by **Prince Kumar** (B.Tech Electrical Engineering, Sandip University, Nashik). CampusLoop connects event discovery, opportunities, student projects, profiles and a separate event administration workspace.

![CampusLoop workflow schematic, not a runtime screenshot](docs/portfolio-architecture.svg)

[Engineering case study](docs/PORTFOLIO-CASE-STUDY.md) | [Verification record](docs/VERIFICATION.md) | [Local setup](#run-locally)

## Actual public-source landing captures (27 December 2026)

| Desktop, 1440 × 1000 | Mobile, 390 × 844 |
| --- | --- |
| ![Actual local desktop landing screen](docs/showcase/screenshots/public-landing-desktop.png) | ![Actual local responsive landing screen](docs/showcase/screenshots/public-landing-mobile.png) |

Genuine Chromium captures from the unchanged public source at commit `9eeef033195e9de946845544cb6bd190e7b884cb`. Node.js 24.24.0 and npm 11.21.3 restored the lockfile (369 packages, lifecycle scripts disabled). Next.js local development served the landing route with HTTP 200 on both viewports; mobile menu open/close passed. No page errors, failed requests, HTTP errors, or external browser requests were observed in this limited run. Supabase, Cloudflare and Razorpay credentials were unset; payments were disabled. The landing content includes prototype marketing copy; this is not proof of authentication, billing, student account creation, database access, pricing, production deployment or full app operation. [Capture manifest](docs/showcase/screenshots/runtime-capture.json).

## Scope and engineering status

| Area | Implementation |
| --- | --- |
| Student experience | Landing page, dashboard, profiles, opportunities and projects |
| Events | Event browsing, registration flows and admin editing |
| Integration boundaries | Supabase authentication/data, optional Cloudflare AI helpers and opt-in Razorpay billing routes |
| Data setup | SQL schemas and a sample event in [supabase/](supabase/); no production data or admin assignment records |

This is a development prototype, not a deployed or university-endorsed service. The earlier nullable event description type error was corrected without modifying runtime behavior. TypeScript static verification passed after the correction. No production build, service deployment, authentication, data registration, external AI call or payment was run in this publication pass.

## Architecture

```mermaid
flowchart LR
  User[Browser] --> UI[Next.js student and admin pages]
  UI --> API[Next.js API routes]
  UI --> Auth[Supabase sandbox auth]
  API --> DB[Supabase sandbox schema]
  API -. optional .-> AI[Cloudflare AI]
  API -. disabled by default .-> Pay[Razorpay test integration]
```

## Run locally

The preserved lockfile was restored with Node.js 24.20.0 and npm 11.19.0 using offline package cache (368 packages). These are the actual tested versions, not a guarantee of compatibility with every version.

```powershell
git clone https://github.com/iamprince3/CampusLoop.git
Set-Location CampusLoop
npm ci
Copy-Item .env.example .env.local
# Provide only your isolated sandbox values in .env.local before starting.
npm run dev
```

Open http://localhost:3000. The Supabase client requires sandbox URL and anon key to initialize; server-admin routes require the corresponding sandbox server-side key. Review the supplied SQL scripts and apply only to a disposable test database. Never copy real user records or production credentials. Keep `PAYMENTS_ENABLED=false` in development; Cloudflare and Razorpay integrations require separately configured sandbox credentials and are not exercised. Do not use production endpoints or public registrations without a full authorization/security review.

Static verification from the repository root:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --incremental false
```

## Source map

- [app/](app/) – Next.js routes, components, and API handlers.
- [lib/](lib/) – sandbox client and subscription helpers.
- [supabase/](supabase/) – schema and database logic.
- [public/](public/) – standard framework static assets.
- [RESTORE_LATEST_LOCAL.md](RESTORE_LATEST_LOCAL.md) – preserved historical development backup note.

The earlier private restore branch remains preserved. The public main branch includes the latest audited snapshot plus a narrow type-compatibility fix and documentation. No database exports, real accounts, machine-local configuration, credential values, or generated build outputs are included.

## License

Original authored application logic and project documentation are licensed under [MIT](LICENSE). Third-party dependencies, framework-origin artwork, logos and trademarks retain their own rights; see [NOTICE.md](NOTICE.md).


## Technical documentation and presentation

- [Technical report and migration SOP (PDF)](Documentation/Industrial_SOP/CampusLoop_Technical_Report_and_SOP.pdf)
- [Editable report (DOCX)](Documentation/Industrial_SOP/CampusLoop_Technical_Report_and_SOP.docx)
- [Markdown technical SOP](Documentation/Industrial_SOP/CampusLoop_README_SOP.md)
- [Engineering presentation (PPTX)](Documentation/Industrial_SOP/CampusLoop_Engineering_Presentation.pptx)
- [Supplementary file checksums](Documentation/Industrial_SOP/SHA256SUMS.txt)

These materials document the original public source, its recorded checks and known limitations. No fresh execution or production deployment is claimed.

## Professional engineering documentation

- [Technical report (PDF)](docs/Professional_Report.pdf) — 7 pages, project architecture, process flow, demonstrated scope and validation boundaries.
- [Professional presentation (PowerPoint)](docs/Professional_Presentation.pptx) — 8 editable slides with standard fade transitions.

The earlier professional documents contain source and static compiler evidence; the limited actual public landing screenshots above supplement that historical scope. No production deployment is claimed.


## Reproduction reference index

Node lock and env example; data/auth environment needed; no public production claims.

- Dependency/installation manifest: [package-lock.json](https://github.com/iamprince3/CampusLoop/blob/3c3bcac36e8001cff910bd242ba9673c4cfb066b/package-lock.json)
- Dependency/installation manifest: [package.json](https://github.com/iamprince3/CampusLoop/blob/3c3bcac36e8001cff910bd242ba9673c4cfb066b/package.json)
