# Feature: vertical slices (clean architecture)

## Objective
Reorganize `src/` into vertical slices per domain, each with its own ports (application), adapters (infrastructure) and UI, keeping the single switch point for the data backend (`DATA_BACKEND`).

## Scope
- Move `src/services/*` into `src/features/<slice>/{application,infrastructure}`.
- Move `src/lib/*` domain rules to `src/shared/domain`, helpers to `src/shared/lib`, Supabase plumbing to `src/shared/infrastructure/supabase`.
- Move components to their slice `ui/` folder, generic UI to `src/shared/ui`.
- Composition root at `src/composition/services.ts`.
- Rewrite imports to `@/` paths. No behavior change.

## Out of scope
- New features (tenant login, fiscal service, sign-out button, date fix).
- Typed Supabase client.

## Constraints
- Single commit on `refactor/vertical-slices`.
- Pages in `src/app` remain thin route entries.
- Behavior-preserving: typecheck, tests, lint and both builds must pass.

## Acceptance criteria
- `npx tsc --noEmit`, `npm test`, `npx eslint`, `npm run build` pass with mock and with `DATA_BACKEND=supabase`.
- No import from a slice's infrastructure outside `composition/`.

## Tasks
- [x] T1 Move files with a mapping script and rewrite imports (66 files, 155 specifiers).
- [x] T2 Split composition root (`composition/services.ts`, `composition/supabase.ts`).
- [x] T3 Fix anything tsc/tests report (added `vitest.config.mts` with the `@/` alias).
- [x] T4 Verify typecheck (ok), tests (36 passed), eslint (ok), build mock (ok), build supabase (ok).
- [ ] T5 Commit and request review.

## Route
Delegated direct is not required for a mechanical move; the move is scripted and verified by the compiler. Route: direct inline.

## Progress
- T1 in progress.
