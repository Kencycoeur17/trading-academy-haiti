import Link from 'next/link'
import { Logo } from '@/components/brand/logo'

export function LandingFooter() {
  return (
    <footer className="bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-3">
            <Logo />
            <p className="text-sm leading-relaxed text-muted-foreground">
              Powered by <strong className="text-foreground">Braintechken</strong>. Yon inisyativ edikatif pou fè finans ak trading aksesib an kreyòl.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <p className="font-medium">Legal</p>
            <Link href="/legal/privacy" className="text-muted-foreground hover:text-foreground">
              Politik konfidansyalite
            </Link>
            <Link href="/legal/terms" className="text-muted-foreground hover:text-foreground">
              Kondisyon itilizasyon
            </Link>
            <Link href="/legal/risk" className="text-muted-foreground hover:text-foreground">
              Avètisman sou risk
            </Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <p className="font-medium">Kontak</p>
            <a href="https://github.com/Kencycoeur17/trading-academy-haiti/issues" className="text-muted-foreground hover:text-foreground" rel="noopener noreferrer" target="_blank">
              Rapòte yon pwoblèm sou GitHub
            </a>
          </div>
        </div>
        <p className="rounded-lg border border-gold/40 bg-gold/10 p-3 text-xs leading-relaxed">
          Avètisman: Trading ak kriptomonnen gen gwo risk. Ou ka pèdi tout kapital ou. Platfòm sa a edikatif sèlman; li pa bay konsèy finansye, siyal, ni
          rekòmandasyon envestisman. Rezilta fiktif pa garanti okenn rezilta reyèl.
        </p>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Trading Academy Haïti™ · Braintechken</p>
      </div>
    </footer>
  )
}
