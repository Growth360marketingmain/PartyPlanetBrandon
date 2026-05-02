## Add a Google Reviews section under "Our Work"

A polished, brand-consistent reviews section pulling from your Google Business Profile (Party Planet).

### How Google reviews actually work

Google does not offer a free, no-key way to embed reviews. There are three real options — pick one:

**Option A — Live, automatic (recommended for "real")**
Use the **Google Places API → Place Details** endpoint, which returns up to **5 most-relevant reviews** plus the overall rating and review count. Refreshes automatically.
- Needs: a Google Cloud project, Places API enabled, and a paid API key (Google gives a $200/month free credit which more than covers a small site).
- Limitation: only the latest 5 reviews are exposed by Google's API — this is a Google policy, not something we can work around. If you want more than 5 visible, you'd need to combine the live 5 with a few hand-curated ones.

**Option B — Curated (no key, no cost)**
You paste in 6–10 of your favorite real reviews (name, rating, date, text). Looks identical, never breaks, no API spend. Easy to update later.

**Option C — Third-party widget (e.g. Elfsight, Trustmary, EmbedSocial)**
Drop-in iframe. Pulls all reviews live. Costs $5–$15/mo and adds a third-party script to your site.

### What gets built (regardless of option)

A new `<CustomerReviews />` section placed in `src/pages/Index.tsx` directly below `<WorkShowcase />`.

```text
┌──────────────────────── Customer Reviews ─────────────────────────┐
│  [G logo]  4.9 ★★★★★   ·   based on 187 Google reviews            │
│                                                                   │
│  What our customers are saying                                    │
│  Real reviews from celebrations across Tampa Bay.                 │
│                                                                   │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────  │
│  │ ★★★★★         │ │ ★★★★★         │ │ ★★★★★         │ │ ★★★★★    │
│  │ "The arch... │ │ "Showed up.. │ │ "Best balloon│ │ "Made my  │
│  │            " │ │            " │ │            " │ │         " │
│  │ — Sarah M.   │ │ — Marcus T.  │ │ — Priya K.   │ │ — James B.│
│  │ 2 weeks ago  │ │ a month ago  │ │ 3 months ago │ │ 5 mo ago  │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────  │
│                                                                   │
│           [ Read all reviews on Google → ]                        │
└───────────────────────────────────────────────────────────────────┘
```

- 4-card grid on desktop, 2-up tablet, 1-up swipeable on mobile (reusing the same touch/drag pattern from the Our Work carousel).
- Each card: 5 gold stars, large quote in Fraunces, reviewer name + relative date, small Google "G" mark.
- Header band shows aggregate rating + total review count + Google logo for credibility.
- "Read all reviews on Google" CTA links to your Business Profile.
- Uses your existing tokens: `bg-card`, `ring-foreground/[0.06]`, sage accent for stars on hover, Fraunces for quotes, Inter for meta.

### Technical details (Option A)

If you choose live reviews:
1. Enable **Lovable Cloud** so we can store the API key as a secret.
2. You add `GOOGLE_PLACES_API_KEY` (we'll request it via the secrets tool when ready).
3. Edge function `get-google-reviews` calls
   `https://places.googleapis.com/v1/places/{PLACE_ID}?fields=rating,userRatingCount,reviews`
   with the API key. Returns the 5 reviews + aggregate.
4. Frontend caches the response in `localStorage` for 24h to keep API calls minimal.
5. We need your **Place ID** — it's not in the share link you sent. You can get it free at https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder (search "Party Planet Brandon").

### Technical details (Option B — fastest, free)

Create `src/data/reviews.ts` with a typed array of reviews you provide (we can pre-fill plausible placeholders styled like real Google reviews until you copy/paste your actual ones from your profile). Component reads from this file. No backend, no key, no recurring cost.

### Files I'll create / change

- `src/components/CustomerReviews.tsx` (new)
- `src/data/reviews.ts` (new — Option B) **or** `supabase/functions/get-google-reviews/index.ts` (Option A)
- `src/pages/Index.tsx` (insert section under `<WorkShowcase />`)

### Question before I build

Which option do you want? I'll ask you with a quick choice once you approve this plan.