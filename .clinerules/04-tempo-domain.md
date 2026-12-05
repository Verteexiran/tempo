# TEMPO product rules (non-negotiable; from the spec)

Sources: `docs/spec/00-global.md` (global rules), `docs/spec/screens/<ID>.md` (per screen), `docs/registry/*.json` (IDs),
`docs/design/design-language.md` (visual language only). Order of authority: approved UX/UI (appearance) >
screen spec (behavior) > prototype HTML (interaction reference only) > JSON registry (identifiers).

- Preserve all 80 Screen IDs, 12 Flow IDs, 65 Action IDs and 48 QA IDs. Never rename or renumber.
- Missing data is not zero. Stale is not fresh. Simulated/demo data must never look real. No demo values in production code.
- Every health datapoint keeps: user, source/device id, observed time, received time, timezone offset, unit, quality,
  entry method, provenance, schema version. User-entered and device-measured stay distinguishable.
- Four separate concepts, never merged: account/consent record, in-app permission, native OS permission, AI data permission/family sharing.
- Consent revocation must propagate to AI retrieval, memory, family sharing, tokens and caches.
- Device pairing != permission granted != data synced != data fresh != data quality-valid. Five separate states.
- Notification states stay separate: seen, acknowledged, resolved, delivered.
- Never claim success (saved, sent, delivered, connected) before the authoritative service/native layer confirms it.
- Do NOT invent: Health Score / Readiness / SORA formulas, medical normal ranges or thresholds, diagnosis or treatment advice,
  legal text, prices/entitlements, device compatibility lists, SOS recipients/channels/numbers. Build "pending configuration" states.
- SORA stays disabled; SOS is preview-only; Plans (P-14) is a placeholder; Local AI is local-first with NO cloud fallback.
- OTP `123456`-style fixed codes exist only in an isolated development fixture and must be impossible in production.
- No account enumeration: auth responses are identical for existing and new numbers until OTP is verified.
- Prototype-only UI (workbar, screen index, inspectors, QA checkboxes) never ships.
