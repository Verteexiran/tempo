# ADR 0001: Technology Stack

## Context

TEMPO is a Persian-only (RTL, Jalali calendar, Vazirmatn) personal-health Android application. The project uses a monorepo structure separating backend and mobile concerns.

## Decision

- **Monorepo structure**: Single repository containing `backend/`, `mobile/`, `docs/`, `scripts/`, and `.github/` directories. Shared tooling and configuration where possible.
- **Backend**: FastAPI (Python 3.13) with SQLAlchemy 2.x (async) + asyncpg for PostgreSQL 16, Redis 7 for caching, structlog for structured logging, PyJWT for authentication, httpx for outbound HTTP.
- **Mobile**: Expo (development builds, NOT Expo Go) + React Native + TypeScript strict. React Navigation (native-stack + bottom-tabs), Zustand (client state), TanStack Query (server state), react-hook-form + zod (forms), i18next (Persian only), date-fns-jalali (calendar), expo-secure-store, react-native-svg.
- **Architecture**: API -> Services -> Repositories -> Models. Async everywhere. Authorization enforced server-side.
- **DevOps**: Alembic for migrations, Docker for containerization, Google Play / Bazaar / Myket for distribution.
- **SMS**: Kavenegar SMS service behind an `SmsProvider` interface for testability.
- **Local AI**: Behind a `LocalInferenceRuntime` interface with mock runtime for offline-first AI features.
- **Persian only**: All UI text, validation, and logic. RTL direction. Jalali calendar via date-fns-jalali. Vazirmatn font bundled locally.
- **Android only v1**: iOS support deferred to future versions.

## Consequences

- **Pros**: Shared context across teams, single source of truth for decisions, easier coordination, consistent patterns.
- **Cons**: Monorepo tooling complexity, larger clone size, requires careful dependency management.
- **Backend**: FastAPI productivity + async performance, PostgreSQL reliability, Redis caching benefit.
- **Mobile**: Expo dev builds for native feature access, TypeScript strict typing, RTL support built-in.
- **SMS Provider**: Kavenegar integration abstracted behind interface, enabling mock/fake SMS in tests.
- **Local AI**: Interface allows mock runtime during development; real local inference when ready.
- **Distribution**: Google Play, Bazaar, Myket (Android-only for v1).

---
