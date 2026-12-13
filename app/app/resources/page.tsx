import type { Metadata } from 'next'
import { ExternalLink } from 'lucide-react'
import { Disclaimer, PageHeader } from '@/components/page-header'

export const metadata: Metadata = { title: 'Resous' }

type Resource = { name: string; url: string; kind: 'edu' | 'tool' | 'platform'; desc: string; cost: string; note?: string }

const RESOURCES: Resource[] = [
  { name: 'Binance Academy', url: 'https://academy.binance.com/', kind: 'edu', desc: 'Atik ak videyo gratis sou blockchain, kripto ak sekirite.', cost: 'Gratis', note: 'Seksyon edikatif la ouvè pou tout moun; sa pa vle di exchange lan disponib pou ou.' },
  { name: 'Investopedia', url: 'https://www.investopedia.com/', kind: 'edu', desc: 'Diksyonè finansye ak atik detaye (an angle).', cost: 'Gratis' },
  { name: 'CoinGecko', url: 'https://www.coingecko.com/', kind: 'tool', desc: 'Pri, kapitalizasyon ak enfòmasyon sou kriptomonnen. Se sous done Market Watch la.', cost: 'Gratis' },
  { name: 'CoinMarketCap', url: 'https://coinmarketcap.com/', kind: 'tool', desc: 'Done mache kripto ak lis exchange.', cost: 'Gratis' },
  { name: 'TradingView', url: 'https://www.tradingview.com/', kind: 'tool', desc: 'Grafik avanse ak paper trading. Disponib sou web, Android ak iPhone.', cost: 'Plan gratis + plan peye', note: 'Itilize paper trading la sèlman pou aprann.' },
  { name: 'MetaTrader 5', url: 'https://www.metatrader5.com/', kind: 'platform', desc: 'Platfòm trading koutye forex itilize. Kont demo disponib atravè koutye yo.', cost: 'Lojisyèl gratis', note: 'Anpil koutye ki ofri l pa reglemante e yo ofri gwo levye. Rete sou kont demo.' },
  { name: 'Binance (exchange)', url: 'https://www.binance.com/', kind: 'platform', desc: 'Exchange kripto reyèl.', cost: 'Frè sou tranzaksyon', note: 'Platfòm tranzaksyon reyèl. Verifye kondisyon itilizasyon pou peyi ou ak laj minimòm (18 an).' },
  { name: 'Khan Academy — Finans pèsonèl', url: 'https://www.khanacademy.org/college-careers-more/personal-finance', kind: 'edu', desc: 'Kou gratis sou bidjè, epay, kredi ak enterè (an angle).', cost: 'Gratis' },
]

const KIND: Record<Resource['kind'], { label: string; tone: string }> = {
  edu: { label: 'Edikatif', tone: 'text-gain' },
  tool: { label: 'Zouti done', tone: 'text-primary' },
  platform: { label: 'Platfòm tranzaksyon reyèl', tone: 'text-loss' },
}

export default function ResourcesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Resource Center" title="Resous" description="Lyen ofisyèl sèlman. Nou separe resous edikatif yo ak platfòm tranzaksyon reyèl yo." />
      <Disclaimer>Nou pa ankouraje okenn depo. Kondisyon, frè ak disponibilite nan Ayiti ka chanje: verifye sou sit ofisyèl la. Pa janm telechaje APK andeyò Play Store oswa App Store.</Disclaimer>
      {(['edu', 'tool', 'platform'] as const).map((k) => (
        <section key={k} className="flex flex-col gap-3" aria-labelledby={`r-${k}`}>
          <h2 id={`r-${k}`} className={`font-medium ${KIND[k].tone}`}>
            {KIND[k].label}
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {RESOURCES.filter((r) => r.kind === k).map((r) => (
              <li key={r.url} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-medium hover:underline">
                  {r.name} <ExternalLink className="size-4" aria-hidden="true" />
                  <span className="sr-only">(ouvè nan yon nouvo onglè)</span>
                </a>
                <p className="text-sm leading-relaxed text-muted-foreground">{r.desc}</p>
                <p className="text-xs">Pri: {r.cost}</p>
                {r.note && <p className="text-xs leading-relaxed text-gold">{r.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
