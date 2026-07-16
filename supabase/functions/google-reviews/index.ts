import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const PLACE_ID = 'ChIJMzmWV7vNwogRoC37byGXXLs'
const API_KEY = Deno.env.get('GOOGLE_API_KEY') ?? ''

// Reviews whose text matches any of these patterns are hidden from the site
// (e.g. mistakenly naming a competitor). We can't edit the actual Google
// review from here — reply on Google to ask the customer to correct it.
const BLOCKED_PATTERNS: RegExp[] = [/party\s*city/i]

const isBlocked = (text: string) => BLOCKED_PATTERNS.some((re) => re.test(text))

type Cached = { at: number; payload: unknown }
let cache: Cached | null = null
const TTL_MS = 1000 * 60 * 60 * 6 // 6 hours

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    if (!API_KEY) {
      return new Response(JSON.stringify({ error: 'GOOGLE_API_KEY not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (cache && Date.now() - cache.at < TTL_MS) {
      return new Response(JSON.stringify(cache.payload), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
      })
    }

    const res = await fetch(
      `https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=en`,
      {
        headers: {
          'X-Goog-Api-Key': API_KEY,
          'X-Goog-FieldMask':
            'id,displayName,rating,userRatingCount,googleMapsUri,reviews',
        },
      },
    )

    if (!res.ok) {
      const text = await res.text()
      return new Response(JSON.stringify({ error: 'Places API error', detail: text }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await res.json() as {
      rating?: number
      userRatingCount?: number
      googleMapsUri?: string
      reviews?: Array<{
        rating?: number
        relativePublishTimeDescription?: string
        text?: { text?: string }
        originalText?: { text?: string }
        authorAttribution?: { displayName?: string; photoUri?: string; uri?: string }
      }>
    }

    const payload = {
      aggregate: {
        rating: data.rating ?? 0,
        count: data.userRatingCount ?? 0,
        profileUrl:
          data.googleMapsUri ??
          `https://www.google.com/maps/place/?q=place_id:${PLACE_ID}`,
      },
      reviews: (data.reviews ?? [])
        .filter((r) => {
          const t = r.text?.text ?? r.originalText?.text ?? ''
          return t.length > 0 && !isBlocked(t)
        })
        .map((r) => {
          const name = r.authorAttribution?.displayName ?? 'Google user'
          return {
            name,
            initial: name.trim().charAt(0).toUpperCase() || 'G',
            rating: Math.max(1, Math.min(5, Math.round(r.rating ?? 5))),
            relativeDate: r.relativePublishTimeDescription ?? '',
            text: r.text?.text ?? r.originalText?.text ?? '',
            photoUrl: r.authorAttribution?.photoUri ?? null,
            profileUrl: r.authorAttribution?.uri ?? null,
          }
        }),
    }

    cache = { at: Date.now(), payload }

    return new Response(JSON.stringify(payload), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})