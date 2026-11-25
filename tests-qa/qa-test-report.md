# Talk2DB QA execution report

## Verified run

Executed on 2026-11-25 against the production build, using Node.js 22.21.1 and a disposable local PostgreSQL 18 database seeded only for the integration checks.

| Check | Result |
| --- | ---: |
| Jest suites | 8 passed |
| Jest cases | 134 passed, 0 failed, 0 skipped |
| Selenium browser cases | 11 passed, 0 failed |
| Next.js production build | Passed |
| `git diff --check` | Passed |
| ESLint on changed app files | Passed |

The Jest run included all 29 Query Studio database integration cases. The database URL was provided explicitly through `TALK2DB_TEST_DATABASE_URL`; the app's configured database was not used. Selenium exercised the built app at `/demo`, including natural-language and direct SQL queries, presets, schema explorer, profiler, visualizer, auth-page rendering, guest API safety, proxy redirects, and the hydration-warning check.

## Reproduce

From `sql-chat-app/nextjs-app`, run Jest with a disposable PostgreSQL database that has the expected seeded `employees` table:

```bash
RUN_TALK2DB_LIVE_DB_TESTS=true \
TALK2DB_TEST_DATABASE_URL='postgresql://USER:PASSWORD@HOST:PORT/DISPOSABLE_TEST_DB' \
npx jest --config=jest.config.js --runInBand
```

From the repository root, run browser checks while the production app is serving on the configured base URL:

```bash
TALK2DB_BASE_URL=http://localhost:3000 python3 tests-qa/selenium_demo_e2e.py
```

Build the app from `sql-chat-app/nextjs-app` with Node.js 20.9 or newer:

```bash
npm run build
```

## Remaining static-analysis findings

The full ESLint scan is not clean: it reports 269 errors and 19 warnings across 90 files, mostly `no-explicit-any` findings. The changed app files (`src/app/demo/page.tsx`, `src/app/layout.tsx`, `src/lib/demoData.ts`, and `src/proxy.ts`) pass targeted ESLint. These repository-wide lint findings are separate from the passing build, Jest, and Selenium results.
