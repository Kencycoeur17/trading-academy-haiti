import {currentSession as sessionGuard} from '@/lib/cohort/server'
import { z } from 'zod'
const response = z.object({ data: z.object({ currency: z.literal('USD'), rates: z.record(z.string(), z.string()) }) })
const symbols = ['HTG', 'EUR', 'CAD', 'DOP', 'BTC', 'ETH', 'SOL', 'USDC', 'USDT', 'XRP', 'ADA']
export async function GET() {
 if(!await sessionGuard())return new Response('Connexion requise',{status:401,headers:{'Cache-Control':'private,no-store'}})

  try {
    const upstream = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD', {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })
    if (!upstream.ok) throw Error()
    const { data } = response.parse(await upstream.json())
    const rates: Record<string, number> = {}
    for (const symbol of symbols) {
      const rate = Number(data.rates[symbol])
      if (Number.isFinite(rate) && rate > 0 && Number.isFinite(1 / rate)) rates[symbol] = rate
    }
    if (!Object.keys(rates).length) throw Error()
    return Response.json(
      { rates, at: new Date().toISOString() },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
