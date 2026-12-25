# Verification evidence and limitations

## Audited development source

- Original default branch commit: `749d943c165a9f5ea8ce1665caeb43ce6683c82e`.
- Preserved latest-local development branch commit: `38bb68c798fef3c5c871498e3c7ab1c1ace59e40`.
- Publication builds upon the latest-local commit; prior history and the restore branch are retained.

## Offline static validation

Actual toolchain: Node.js 24.20.0 | npm 11.19.0.

1. `npm ci --offline --ignore-scripts --no-audit --no-fund`: exit **0**, installed 368 packages from local cache; no dependency lifecycle scripts or external service calls.
2. `tsc --noEmit --incremental false`: baseline exit **2**; reproduced **TS2322** in the event-editor call, where nullable description did not satisfy the input type.
3. Narrow fix: permit null in event editor description, start time and end time input declarations, matching the existing null-coalescing behavior. No runtime logic changed.
4. Same `tsc --noEmit --incremental false`: exit **0**, no compiler diagnostics.

## Privacy and safe use

All previously tracked source-tree blobs across both branches were inspected using filename screening and targeted credential/PII pattern checks. No database dumps, private account records, populated credential keys, or real RSVP data were found. Sample contact values are placeholders. The standard SVG and framework favicon are not user photos. An example workshop seed is not a registration record. Billing remains disabled by the supplied example setting.

**Not independently verified:** Next.js production build, live UI interaction, deployment, Supabase policy behavior, sign-up/login, registration, external AI, subscriptions, or payment transactions. The source contains integration routes only; configure a disposable sandbox and perform authorization and safety testing before any deployment. These boundaries are intentionally not hidden.
