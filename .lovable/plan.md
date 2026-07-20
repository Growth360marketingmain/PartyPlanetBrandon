# Why you're still burning ~30 credits/night

## What the numbers show (Jul 17 → Jul 20, no builds those nights)

Last 3 days of usage, grouped by billable item:

- **Cloud compute XL — 117.68 credits (~39/day)** ← the entire problem
- Project Monitoring — 8.70
- Cloud compute pico — 6.59
- Cloud functions — 4.57
- Cloud realtime — 3.65
- Cloud egress — 3.11
- Everything else — <1 combined

So it isn't functions, isn't realtime, isn't monitoring — it's still **Cloud compute XL**, exactly like last time.

## The contradiction

- `project_info` reports the instance as **Mini**.
- Billing is still charging **XL every day** at ~$1.30/credit-equivalent worth of compute.

That means one of two things is true, and I can't tell which from inside the project:

1. The XL → Mini resize was applied to the DB compute, but a **second compute resource** (read replica, prior instance, or a stuck migration artifact) is still running at XL and being billed.
2. The resize completed on the infra side but **billing is still metering the old XL size** — a billing lag or a bug on Lovable's side.

Either way, no code change in this project will stop the charge. The last resize call already ran and `project_info` confirms Mini.

## Plan

1. **No code changes.** I've re-verified: instance = Mini, no cron jobs polling, realtime is gated, functions spend is tiny. There's nothing left to optimize in the app.
2. **Escalate to Lovable support** with this exact evidence so they can look at the billing/infra mismatch on their side:
   - Project ref: `reqbruiygikwbtduuxpw`
   - `project_info` reports instance size **Mini**
   - Billing period Jul 17–20 still shows **Cloud compute XL: 117.68 credits** with no build activity
   - Ask them to confirm the actual running compute size and, if it truly is Mini, correct the metering / credit back the XL charges
3. I'll draft the support message for you to send (or paste into a support ticket) — that's the only remaining lever.

## What I need from you

Approve this and I'll write the support message. If you'd rather try one more thing first — e.g. re-issue the resize call to force Mini again in case it silently reverted — say the word and I'll do that instead.
