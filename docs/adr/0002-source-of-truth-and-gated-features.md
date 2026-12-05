# ADR 0002: Source of Truth and Gated Features

## Order of Authority

The following order determines which source takes precedence when conflicts arise:

1. **Approved final UX/UI design** - Visual layout, typography, colors, spacing, components, responsive behavior, and final copy from the approved design. This is the highest authority for UI/visual matters.

2. **Screen-by-Screen Specification** - Semantic content on every screen, exact Screen IDs, control purpose, data fields, validation, action behavior, and navigation mapping from `docs/spec/00-global.md`.

3. **TEMPO v3.0 HTML prototype** - Runnable reference for the currently simulated flow and the visible control inventory. Does NOT dictate the mobile app design.

4. **JSON manifest** (`docs/registry/*.json`) - Machine-readable registry of Screen IDs, Flow IDs, Action IDs, startup-readiness items, and QA cases. IDs from this registry must be preserved and never silently renamed.

## Gated Features

The following features are gated and must not be activated until specific release gates are approved:

- **SORA**: Stay disabled. Do not implement SORA formulas, readiness calculations, or claims until explicit approval.
- **SOS (Operational)**: Preview-only mode. Do not implement operational SOS with real emergency channels until approved.
- **Plans (P-14)**: Placeholder UI only. No real pricing, subscription entitlements, or payment integration.
- **Clinical formulas/normal ranges**: Never invent or hardcode medical normal ranges, thresholds, or diagnosis/treatment advice.
- **Health Score/Readiness formulas**: Do not create scoring formulas that claim medical validity.
- **Local AI cloud fallback**: Local AI is local-first with NO cloud fallback. All retrieval must be permission-scoped and on-device.

## Consequences

- **Pros**: Clear authority chain prevents UI/behavior drift, gated features prevent accidental release of unstable or medically claim-bearing functionality, IDs preserved from registry ensure consistency.
- **Cons**: Development must feature-flag gated components carefully, must resist pressure to implement features before approval.

---
