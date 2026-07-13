# End-to-end regression tests

These tests drive the live storefront in a headless Chromium and assert that
every shop page and every mega-menu dropdown reports the same product count
for each Woo top-level category.

## Setup

```bash
bun add -D @playwright/test
bunx playwright install --with-deps chromium
```

## Run

```bash
# Local dev server
E2E_BASE_URL=http://localhost:8080 bunx playwright test

# Preview / staging
E2E_BASE_URL=https://id-preview--<id>.lovable.app bunx playwright test
```

## What is covered

- `shop-parity.spec.ts` — for every published top-level category:
  1. Reads the numeric badge shown in the mega-menu dropdown.
  2. Opens `/shop/<slug>` and reads the "Showing X of Y" total.
  3. Asserts both numbers match.
- Reads the total for `/shop` as a sanity check against the live category
  data returned by the `parity-check` edge function when credentials are
  provided (same env vars as `src/__tests__/storefront-parity.test.ts`).

## Why we keep this outside `src/`

Vitest runs the pure DB regression (`src/__tests__/menu-vs-shop-counts.test.ts`)
in the standard `bun run test` pipeline. The Playwright browser tests are
heavier and require a running preview; keeping them in `e2e/` lets CI run
them on a schedule or before publish, separate from unit tests.