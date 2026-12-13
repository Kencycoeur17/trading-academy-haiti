import type { Metadata } from 'next'
import { Disclaimer, PageHeader } from '@/components/page-header'

export const metadata: Metadata = { title: 'Eksplore mache yo' }

const MARKETS = [
  { name: 'Kriptomonnen', what: 'Jeton dijital ki echanje sou blockchain ak sou exchange.', hours: '24/7', liquidity: 'Wo pou BTC/ETH, fèb pou ti jeton', vol: 'Trè wo', fees: 'Frè exchange + frè rezo', risk: 'Hack, faybles regilasyon, manipilasyon', access: 'Fasil, men anpil platfòm pa disponib oswa pa reglemante pou Ayiti', reg: 'Trè diferan selon peyi; souvan pa gen pwoteksyon envestisè' },
  { name: 'Forex', what: 'Echanj lajan peyi (EUR/USD, USD/JPY...).', hours: '24/5 (lendi–vandredi)', liquidity: 'Pi gwo mache nan mond lan', vol: 'Modere, men levye fè l danjere', fees: 'Spread + swap', risk: 'Levye, koutye ki pa reglemante', access: 'Anpil koutye ofri gwo levye: se yon gwo pyèj pou debitan', reg: 'Reglemante pa CFTC/NFA (USA), FCA (UK), ESMA (EU)...' },
  { name: 'Aksyon', what: 'Moso pwopriyete nan yon konpayi.', hours: 'Lè bous la ouvè (ex: NYSE 9:30–16:00 ET)', liquidity: 'Wo pou gwo konpayi', vol: 'Modere', fees: 'Komisyon + spread', risk: 'Konpayi ka fè fayit', access: 'Mande yon koutye ki aksepte rezidan peyi ou', reg: 'Byen reglemante (SEC, AMF...)' },
  { name: 'Endis', what: 'Panye aksyon ki mezire yon mache (S&P 500, Nasdaq 100).', hours: 'Lè bous la', liquidity: 'Wo', vol: 'Pi ba pase yon sèl aksyon', fees: 'Depann sou pwodui a', risk: 'Tout mache a ka bese', access: 'Atravè ETF oswa fon', reg: 'Depann sou pwodui a' },
  { name: 'ETF', what: 'Fon ki echanje tankou yon aksyon, souvan li swiv yon endis.', hours: 'Lè bous la', liquidity: 'Wo pou gwo ETF', vol: 'Modere', fees: 'Frè jesyon anyèl (expense ratio)', risk: 'Risk mache a', access: 'Mande yon koutye', reg: 'Byen reglemante' },
  { name: 'Matyè premyè', what: 'Lò, petwòl, kafe, ble...', hours: 'Depann sou kontra a', liquidity: 'Varye', vol: 'Wo (meteo, jeopolitik)', fees: 'Kontra a tèm, frè stokaj', risk: 'Levye, gwo mouvman', access: 'Konplèks pou debitan', reg: 'CFTC (USA) pou kontra a tèm' },
  { name: 'Obligasyon', what: 'Prè ou fè yon gouvènman oswa konpayi kont enterè.', hours: 'Lè mache a', liquidity: 'Varye', vol: 'Ba pou obligasyon leta solid', fees: 'Spread', risk: 'Enflasyon, to enterè, defo peman', access: 'Atravè koutye oswa fon', reg: 'Byen reglemante' },
]

const ROWS: [keyof (typeof MARKETS)[number], string][] = [
  ['what', 'Fonksyònman'],
  ['hours', 'Orè'],
  ['liquidity', 'Likidite'],
  ['vol', 'Volatilite'],
  ['fees', 'Frè'],
  ['risk', 'Risk prensipal'],
  ['access', 'Aksesiblite'],
  ['reg', 'Regilasyon jeneral'],
]

export default function MarketsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Market Explorer" title="Eksplore mache finansye yo" description="Konpare mache yo pou konprann kijan yo fonksyone. Nou pa rekòmande okenn aktif ni koutye." />
      <Disclaimer>Enfòmasyon regilasyon yo jeneral epi yo ka chanje. Verifye toujou si yon sèvis gen lisans e si li aksepte rezidan Ayiti anvan ou itilize l.</Disclaimer>
      <ul className="grid gap-4 md:grid-cols-2">
        {MARKETS.map((m) => (
          <li key={m.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold">{m.name}</h2>
            <dl className="flex flex-col gap-2 text-sm">
              {ROWS.map(([k, label]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="leading-relaxed">{m[k]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}
