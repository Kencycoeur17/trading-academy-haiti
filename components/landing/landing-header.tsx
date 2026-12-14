import Link from 'next/link'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/shell/theme-toggle'

const links = [
  { href: '#misyon', label: 'Misyon' },
  { href: '#pakou', label: 'Pakou' },
  { href: '#simulateur', label: 'Simulateur' },
  { href: '#faq', label: 'FAQ' },
]

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 md:px-6">
        <Link href="/" aria-label="Trading Academy Haïti — akèy">
          <Logo />
        </Link>
        <nav aria-label="Seksyon" className="ml-6 hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm">
            <Link href="/app/academy/0">Kòmanse aprann</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
