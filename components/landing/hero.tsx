import Link from 'next/link'
import { ArrowRight, ShieldCheck, WifiOff, Languages } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CandleStrip } from './candle-strip'

export function Hero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:items-center md:px-6 md:py-20">
        <div className="flex flex-col gap-6">
          <p className="w-fit rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-xs font-medium text-gold">100% edikatif · Lajan fiktif sèlman</p>
          <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            Aprann trading, <span className="text-primary">san riske kòb ou.</span>
          </h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">Aprann. Konprann. Pratike. Pwoteje kapital ou.</p>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Yon akademi gratis an kreyòl ayisyen pou jèn, etidyan ak debitan: edikasyon finansye, lekti grafik, jesyon risk ak yon simulateur ki
            sèvi ak 10 000 goud fiktif. Okenn depo, okenn siyal, okenn pwomès.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/app/enskripsyon">
                Vin yon elèv gratis <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/app/academy/0">Aprann kòm envite</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/app/lab">Eseye simulateur a</Link>
            </Button>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Languages className="size-4 text-primary" /> Kreyòl, français, English
            </li>
            <li className="flex items-center gap-2">
              <WifiOff className="size-4 text-primary" /> Mache san entènèt
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" /> Kont opsyonèl
            </li>
          </ul>
        </div>
        <CandleStrip />
      </div>
    </section>
  )
}
