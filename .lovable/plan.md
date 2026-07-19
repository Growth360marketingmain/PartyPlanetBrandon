## Where the ~30 credits/day is going

Yesterday's spend (no builds from you): **41 credits**, of which:

- **Cloud compute XL — 29.7 credits (72%)** ← the real culprit
- Cloud compute pico (secondary) — 1.6
- Cloud functions — 1.4
- Project Monitoring — 2.4
- Everything else combined — ~6

Even though the instance was supposedly moved to "Small" earlier, billing is still charging **XL every single day** — that alone is roughly 900 credits/month burning while the site sits idle. Cloud realtime, which used to cost ~30/day, is already down to ~0.4/day thanks to earlier gating, so that fix stuck. Compute did not.

## Plan

1. **Actually downsize the DB compute from XL → Small.** With the current DB size (~7.5k products, low traffic), Small is plenty. This is the single biggest lever — should cut daily idle spend from ~30 to ~5-8 credits.
2. Leave everything else alone for now. Realtime, functions, egress, project monitoring are all in the noise compared to compute.

## What I'll do

- Call the Cloud resize action to move the instance to **Small**.
- If Small causes timeouts on the storefront, we can step back up to Medium — I'll watch and let you know.
- No code changes.

Approve and I'll do it.