# 10. Product Decisions That Must Not Be Guessed by Engineering

| **Decision** | **Current v3 source status** | **Owner / required approval** |
| --- | --- | --- |
| Final UX/UI and component behavior | Explicitly separate from the HTML. | Product/design owner approves final designs and maps each approved design to existing Screen IDs. |
| Health Score and Readiness formulas | The prototype contains sample/conditional states; formulas are not approved here. | Clinical/product owner plus validation evidence; document inputs, weighting, missing-data and versioning. |
| SORA definition and formula | Explicitly gated/not approved. | Clinical owner, intended-use review, validation and release approval. |
| Medical claims / diagnosis / prediction | Not authorized by this handoff. | Clinical, legal and market-specific regulatory review. |
| Device compatibility | Current device names are demonstrative. | Engineering QA signs off model/firmware/OS compatibility matrix. |
| Local AI runtime and proof | Prototype does not connect to a real model. | Architecture/security owners verify local processing, network path, model registry and evaluation. |
| Legal terms/privacy/retention | P-13 contains placeholder rows; exact legal content is not present. | Legal/privacy owner supplies approved copy, retention and deletion rules. |
| P-13 document destinations | All four rows currently route to P-13 itself. | Product/design decides in-page document view, modal or new approved screen IDs. |
| Subscription/pricing/entitlements | P-14 is conceptual; no payment or price model is defined. | Commercial/product owner defines plans, entitlements, billing and server enforcement. |
| SOS real delivery | Preview/test only; no real call/SMS/location is sent. | Clinical/legal/operations/engineering approval plus real end-to-end delivery testing. |
| Support SLA and diagnostics | Form is a prototype; diagnostics require preview and separate consent. | Support owner defines SLA, escalation, retention and diagnostic allowlist. |
| API routes/database schema | Not specified as implementation-ready contracts in the HTML. | Backend/architecture team authors and reviews API and schema contracts before integration. |

