# Domain structure refactor trail

**Goal.** Make domains obvious without changing behavior.

**Pin.** `pnpm test` passed 34 tests on 2026-11-11 before the move, and again after each unit. `pnpm typecheck` passed after unit 2 and unit 3.

**Target.** Flat `src/domains/{marketing,intake,admin}` and `src/shared`. No four-layer DDD folders. App Router stays thin. One `clients` row for leads.

## Units

| Unit | Change                                                                             | Gate                    |
| ---- | ---------------------------------------------------------------------------------- | ----------------------- |
| 0    | Pin suite                                                                          | `pnpm test` green       |
| 1    | Move `DeskQuery` / `isSort` into the admin model. Stop `load.ts` importing desk UI | pin                     |
| 2    | Create domain folders, move files, update `@/` imports                             | pin + `pnpm typecheck`  |
| 3    | Split intake copy from phone and budget rules                                      | pin                     |
| 4    | Keep app imports on domain modules. Smoke `/contact/` and `/admin/login/`          | pin + typecheck + smoke |

**Out of scope.** Splitting `repository.ts`, CQRS, new features, and deleting unused shadcn.

## Unit 2

Marketing content and UI, intake UI and server modules, admin modules, and the shadcn files the desk imports now live under `src/domains` and `src/shared`. `src/app` and `src/proxy.ts` stayed. `scripts/move-to-domains.mjs` does the moves and the import rewrite. Running it again on this tree is a no-op.

Commit `ecf09065a19d12bde0bb062830736f65ffb53b59`. `pnpm test` passed 34 tests. `pnpm typecheck` passed.

## Unit 3

`src/domains/intake/copy.ts` holds the bilingual prompts, placeholders, budget options, and dial codes. `composePhone`, `budgetLabel`, `normalizePhone`, `IntakeInput`, and `validateIntake` live in `src/domains/intake/validate.ts`. `intake.ts` is gone.

Commit `2916dabe7cd5da1764b5b03600973df43cd9edd6`. `pnpm test` passed 34 tests, including `tests/unit/intake.test.ts`. `pnpm typecheck` passed.

## Unit 4

App pages import domain UI and the domain module they call, such as `load`, `repository`, and `auth/guard`. API routes import `http`, `repository`, and `validate` because those routes are the HTTP boundary. No barrel file was added. A barrel would repeat the same imports in another file.

Smoke on 2026-11-11 at 23:43 UTC, after `pnpm exec next build` and `next start` on `127.0.0.1:3456`.

- `GET /contact/` returned 200. The HTML includes "Tell us about your idea".
- `GET /admin/login/` returned 200. The HTML includes "Sign in" and "This desk is for client records". The response sets the `am_admin_login` cookie.

## Left in place

Unused shadcn files stay under `src/components/ui/`. `src/hooks/use-mobile.ts` stays because only the unused sidebar imports it. The desk's button, card, input, label, textarea, select, badge, sheet, and sonner files moved to `src/shared/ui/`.

Decision rows are in `docs/refactor-domains-decisions.tsv`.

A comment review of the branch diff found no added comments. A second-model read of this trail did not run. Claude, Gemini, and GPT were rejected for weekly usage, and the only model family left was the one that did the work.
