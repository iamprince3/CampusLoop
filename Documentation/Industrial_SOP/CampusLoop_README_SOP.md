# CampusLoop — Campus Community Platform Prototype

**Prince Kumar | Sandip University | v1.0 | 27 December 2026**

Source: https://github.com/iamprince3/CampusLoop — commit `45f58cc2986560c2b7c5952754c032c72a30cddc`

## 1. Project metadata
Target: Next.js, TypeScript, Supabase interfaces, Node 24.20.0/npm 11.19.0

## 2. Executive summary
Connect campus event discovery, student opportunities, projects and admin workflows in a development prototype.

Next.js student/admin routes, API and sandbox Supabase schema; optional Cloudflare AI and disabled-by-default Razorpay test integration.

> **Recorded evidence:** Recorded offline lockfile restored 368 packages. Initial nullable event description mismatch corrected; TypeScript check passed. No production build/auth/payment/data/deployment tests.

> **Scope:** Unendorsed development prototype; no production users, live billing, real registrations or cloud deployment. No real credentials or data in public source.

## 3. Software & PC environment
| Dependency | Requirement |
| --- | --- |
| Runtime | Node 24.20.0 and npm 11.19.0 tested |
| UI | Next.js / TypeScript |
| Optional sandbox DB | Supabase isolated test keys/schema only |
| Optional integrations | Cloudflare/Razorpay disabled/unverified |

## 4. System architecture and BOM

```mermaid
flowchart LR
  N0["Student / admin browser"] --> N1
  N1["Next.js web / API"] --> N2
  N2["Sandbox auth / database"] --> N3
  N3["Optional disabled integrations"]
```

| Component | Specification | Qty |
| --- | --- | --- |
| Workstation | Next.js, TypeScript, Supabase interfaces, Node 24.20.0/npm 11.19.0 | 1 |
| Application | Development UI and sandbox schema, no physical hardware | 1 |
| Physical PLC | Not present | 0 |

Local http://localhost:3000. Sandbox Supabase only with separately authorized credentials; no live service or PLC.

## 5. I/O and tags
| Address | Tag | Type | Meaning |
| --- | --- | --- | --- |
| UI | event / opportunity | record | Student browse |
| UI | registration | mock workflow | Not verified |
| Admin | event edit | nullable fields | Type compatibility fixed |
| Sandbox | auth/DB | scoped records | Test only |
| Integration | PAYMENTS_ENABLED | flag | false by default |

## 6. Sequence
1. Restore locked npm environment.
2. Copy .env.example to .env.local and use only authorized disposable sandbox values.
3. Review database schemas; don't use real accounts.
4. Run development server; verify routes and static types.
5. Treat external AI/payment as disabled until separate authorization and testing.

Student/admin development routes, no verified live mode.

## 7. Program structure
| Layer | Responsibility |
| --- | --- |
| app/ | Next.js views/API routes |
| lib/ | Sandbox clients and subscription helpers |
| supabase/ | SQL schema |
| docs/VERIFICATION.md | Static test evidence |

## 8. Key logic
### Static fix
Nullable event description type mismatch corrected without runtime change.

### Environment boundary
Public snapshot excludes database exports and credentials.

### Capability
TypeScript PASS does not establish production build, auth, payment or deploy.

## 9. Safety / alarms
| Condition | Cause | Action |
| --- | --- | --- |
| Missing sandbox configuration | No project credentials | Supply only authorized disposable values |
| Typecheck failure | Version mismatch | Use lockfile and documented tsc |
| Payment risk | Disabled optional integration | Keep PAYMENTS_ENABLED=false |

## 10. Commissioning
1. Clone CampusLoop or extract ZIP into new working folder.
2. npm ci
3. Copy-Item .env.example .env.local
4. Set only authorized disposable sandbox values before running.
5. npm run dev
6. Open localhost:3000 and run .\\node_modules\\.bin\\tsc.cmd --noEmit --incremental false.
7. Preserve archived evidence and record any fresh checks separately.

## 11. Troubleshooting
| Issue | Response |
| --- | --- |
| Supabase init fails | Sandbox URL/key absent; do not expose credentials. |
| No UI screenshot | Public source includes schematic, not actual runtime captures. |
| Service safety | Keep registrations/payment disabled until independent security and authorization review. |

## 12. HMI / evidence and conclusion
Static-checked development prototype. Full runtime validation and sandbox integrations are future work, not completed production implementation.

Sources:
- https://github.com/iamprince3/CampusLoop/blob/45f58cc2986560c2b7c5952754c032c72a30cddc/README.md
- https://github.com/iamprince3/CampusLoop/blob/45f58cc2986560c2b7c5952754c032c72a30cddc/docs/VERIFICATION.md
- https://github.com/iamprince3/CampusLoop/blob/45f58cc2986560c2b7c5952754c032c72a30cddc/docs/PORTFOLIO-CASE-STUDY.md
- https://github.com/iamprince3/CampusLoop/blob/45f58cc2986560c2b7c5952754c032c72a30cddc/RESTORE_LATEST_LOCAL.md