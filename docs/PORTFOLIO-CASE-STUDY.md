# CampusLoop | Engineering case study

A private Next.js prototype covering event discovery, projects, opportunities and a separate administration surface.

![Workflow schematic](portfolio-architecture.svg)

The diagram shows project structure, not a running UI or a new runtime test.

## Design decision

Separate visitor-facing navigation from event management so that listing and editing can evolve independently. Keep integrations behind service boundaries; do not infer authorization or deploy readiness from route presence.

## Workflow

| Stage | Scope in the project |
| --- | --- |
| Discover | Events and opportunities |
| Participate | Projects and profiles |
| Manage | Separate editor routes |

## Evidence and boundary

This is a source snapshot, not a production release. A previous production build reported a nullable description type error in the event editor. No payment, data, account, or registration flows were run for this docs update.

## Continue reading

[App routes](../app/) · [Shared services](../lib/)
