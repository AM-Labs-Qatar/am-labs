# Domain structure refactor trail

**Goal.** Make domains obvious without changing behavior.

**Pin.** `pnpm test` — 31 passing (2026-11-11). Fixed stale `006_client_extra` assertion; routes 401 suite uses `useTestDb` so rate-limit writes do not hang on remote Turso.

**Target (from explore).** Flat `src/domains/{marketing,intake,admin}` + `shared/`. No four-layer DDD folders. App Router stays thin. One `clients` row for leads.

## Units

| Unit | Change | Gate |
| --- | --- | --- |
| 0 | Pin suite | `pnpm test` green |
| 1 | Move `DeskQuery` / `isSort` into admin model; stop `load.ts` importing desk UI | pin |
| 2 | Create domain folders; move files; update `@/` imports | pin |
| 3 | Split intake copy vs phone rules beside validate | pin |
| 4 | Thin app imports; CDP smoke contact + admin login | pin + smoke |

**Out of scope.** Splitting `repository.ts`, CQRS, new features, deleting unused shadcn until a dedicated cleanup.
