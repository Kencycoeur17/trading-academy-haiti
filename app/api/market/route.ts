import {currentSession as sessionGuard} from '@/lib/cohort/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const SOURCE = 'CoinGecko (api.coingecko.com, piblik)'
const DEFAULT_IDS = ['bitcoin', 'ethereum', 'tether', 'usd-coin', 'solana', 'binancecoin', 'ripple', 'cardano']
const idsSchema = z.array(z.string().regex(/^[a-z0-9-]{1,40}$/)).min(1).max(20)

const coinSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  name: z.string(),
  current_price: z.number().nullable(),
  price_change_percentage_24h: z.number().nullable().optional(),
  total_volume: z.number().nullable().optional(),
  market_cap: z.number().nullable().optional(),
  last_updated: z.string().nullable().optional(),
})

/** Process-level guard so a burst of clients cannot exhaust the public CoinGecko quota. */
let lastUpstream = 0
let lastGood: { key: string; body: unknown } | null = null

export async function GET(req: Request) {
 if(!await sessionGuard())return new Response('Connexion requise',{status:401,headers:{'Cache-Control':'private,no-store'}})

  const raw = new URL(req.url).searchParams.get('ids')
  const parsed = idsSchema.safeParse(raw ? raw.split(',') : DEFAULT_IDS)
  if (!parsed.success) return NextResponse.json({ error: 'Lis aktif la pa valab.' }, { status: 400 })
  const ids = [...new Set(parsed.data)].sort()
  const key = ids.join(',')

  if (lastGood?.key === key && Date.now() - lastUpstream < 60_000) {
    return NextResponse.json(lastGood.body, { headers: { 'Cache-Control': 'private, no-store' } })
  }

  try {
    const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(key)}&price_change_percentage=24h`
    const res = await fetch(url, { headers: { accept: 'application/json' }, next: { revalidate: 120 }, signal: AbortSignal.timeout(8000) })
    if (res.status === 429) return NextResponse.json({ error: 'Limit demann CoinGecko depase. Eseye ankò pita.' }, { status: 503 })
    if (!res.ok) return NextResponse.json({ error: `Sous done a reponn ak erè ${res.status}.` }, { status: 502 })
    const data = z.array(coinSchema).safeParse(await res.json())
    if (!data.success) return NextResponse.json({ error: 'Fòma done sous la chanje.' }, { status: 502 })
    const body = {
      source: SOURCE,
      kind: 'real-delayed',
      at: new Date().toISOString(),
      coins: data.data
        .filter((c) => c.current_price !== null)
        .map((c) => ({ id: c.id, symbol: c.symbol.toUpperCase(), name: c.name, price: c.current_price as number, change24h: c.price_change_percentage_24h ?? null, volume: c.total_volume ?? null, marketCap: c.market_cap ?? null, updated: c.last_updated ?? null })),
    }
    lastUpstream = Date.now()
    lastGood = { key, body }
    return NextResponse.json(body, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return NextResponse.json({ error: 'Pa ka kontakte sous done a.' }, { status: 504 })
  }
}
