'use client'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BookOpen, ChartCandlestick, ShieldCheck, Languages, ListChecks } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/shell/theme-toggle'
import { useLanguage, Switch, Label } from '@/components/studio/language'
import { NAV } from '@/lib/nav'
import { COURSES, GLOSSARY } from '@/lib/content'

export default function HomePage() {
  const { fr, t } = useLanguage()
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex min-h-17 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link href="/" aria-label="Trading Academy Haïti">
            <Logo className="max-[390px]:[&>span]:hidden" />
          </Link>
          <nav className="hidden items-center gap-7 text-sm lg:flex">
            <a href="#pakou">{t('Pakou', 'Parcours')}</a>
            <Link href="/app/market">{t('Mache', 'Marchés')}</Link>
            <Link href="/app/dictionary">{t('Diksyonè', 'Dictionnaire')}</Link>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Switch />
            <ThemeToggle />
            <Link
              className="rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground"
              href="/app/espace-eleve"
            >
              {t('Konekte', 'Connexion')}
            </Link>
          </div>
        </div>
      </header>
      <main id="main">
        <div className="border-b bg-[radial-gradient(ellipse_at_85%_45%,rgba(22,185,154,0.14),transparent_60%)]">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-18">
            <div>
              <p className="kicker flex items-center gap-2 text-primary">
                <span className="h-px w-8 bg-primary" />
                Haïti · {t('Lekòl gratis pou tout moun', 'Académie gratuite pour tous')}
              </p>
              <h1 className="my-6 text-[clamp(2.6rem,5.3vw,4.6rem)] leading-[1.04] font-semibold tracking-[-.055em]">
                {t('Aprann trading', 'Apprends le trading')}
                <br />
                <span className="text-primary">{t('san riske kòb ou.', 'sans risquer ton argent.')}</span>
              </h1>
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
                {t(
                  'Soti nan bidjè fanmi an rive nan lekti grafik. Fè egzèsis an goud, konprann erè w yo epi pratike ak lajan fiktif.',
                  'Du budget familial à la lecture des graphiques. Exerce-toi en gourdes, comprends tes erreurs et pratique avec un capital fictif.',
                )}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/app/enskripsyon"
                  className="inline-flex items-center gap-3 rounded-xl bg-primary px-5 py-3.5 font-semibold text-primary-foreground"
                >
                  {t('Kòmanse gratis', 'Commencer gratuitement')}
                  <ArrowRight size={18} />
                </Link>
                <Link href="/app/onboarding" className="rounded-xl border px-4 py-3.5 font-medium">
                  {t('Teste nivo m', 'Tester mon niveau')}
                </Link>
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck size={17} />
                {t('Kont gratis · San kat ni depo.', 'Compte gratuit · Sans carte ni dépôt.')}
              </p>
            </div>
            <div className="studio-banner space-y-5"><p className="kicker">Trading Academy · Haïti</p><h2 className="text-3xl font-semibold">{t('8 nivo pou w metrize baz yo','8 niveaux pour maîtriser les bases')}</h2>{[t('Aprann ak leson an kreyòl','Étudier en créole ou en français'),t('Pratike ak 10 000 goud fiktif','Simuler avec 10 000 gourdes fictives'),t('Ranpòte badj ak XP','Gagner des badges et des XP')].map((v,i)=><p key={i} className="border-t border-white/20 pt-4"><b className="mr-4 text-emerald-200">0{i+1}</b>{v}</p>)}<Link href="/connexion" className="block rounded-xl bg-emerald-300 p-4 font-bold text-slate-950">{t('Antre nan espas mwen','Accéder à mon espace')} →</Link></div>
          </div>
        </div>
        <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
          <section id="misyon" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: BookOpen,
                title: t('Leson', 'Leçons'),
                detail: t('8 nivo pwogresif', '8 niveaux progressifs'),
                href: '/app/academy',
              },
              {
                icon: ListChecks,
                title: t('Defi pratik', 'Défis pratiques'),
                detail: t('48 kesyon ak koreksyon', '48 questions corrigées'),
                href: '/app/defi',
              },
              {
                icon: Languages,
                title: t('Diksyonè', 'Dictionnaire'),
                detail: GLOSSARY.length + t(' mo nan 3 lang', ' termes en 3 langues'),
                href: '/app/dictionary',
              },
              {
                icon: ChartCandlestick,
                title: 'Trading Lab',
                detail: t('10 000 goud fiktif', '10 000 gourdes fictives'),
                href: '/app/lab',
              },
            ].map(({ icon: Icon, title, detail, href }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center gap-3 rounded-2xl border bg-card p-4 hover:border-primary"
              >
                <Icon className="size-6 text-primary" />
                <div>
                  <h2 className="font-semibold">{title}</h2>
                  <p className="text-xs text-muted-foreground">{detail}</p>
                </div>
                <ArrowUpRight className="ml-auto size-4 text-muted-foreground group-hover:text-primary" />
              </Link>
            ))}
          </section>
          <section id="pakou" className="scroll-mt-24">
            <p className="kicker text-primary">{t('Pakou w', 'Ton parcours')}</p>
            <h2 className="mt-2 mb-7 text-3xl font-semibold tracking-tight">
              {t('Chak nivo gen yon objektif.', 'Un objectif par niveau.')}
            </h2>
            <div className="grid gap-x-10 md:grid-cols-2">
              {COURSES.map((c) => (
                <Link
                  key={c.level}
                  className="flex items-center gap-4 border-t py-5 hover:text-primary"
                  href={'/app/academy/' + c.level}
                >
                  <span className="font-mono text-sm text-primary">0{c.level}</span>
                  {fr ? c.fr : c.title}
                  <ArrowRight className="ml-auto size-4" />
                </Link>
              ))}
            </div>
          </section>
          <div className="studio-banner flex flex-wrap items-center justify-between gap-5">
            <div>
              <h2 className="text-2xl font-semibold">{t('Swiv pwogrè w', 'Suis tes progrès')}</h2>
              <Link href="/app" className="mt-2 inline-block underline">
                {t('Tablo elèv', 'Tableau élève')}
              </Link>
            </div>
            <Link href="/app/enskripsyon" className="rounded-xl bg-emerald-300 px-5 py-3 font-semibold text-slate-950">
              {t('Kreye kont gratis', 'Créer un compte gratuit')}
            </Link>
          </div>
          
          <details>
            <summary className="cursor-pointer text-xl font-semibold">{t('Tout zouti yo', 'Tous les outils')}</summary>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-xl border p-3 hover:border-primary">
                  <Label value={n.label} />
                </Link>
              ))}
            </div>
          </details>
          <section id="faq" className="scroll-mt-24">
            <h2 className="mb-4 text-2xl font-semibold">{t('Kesyon yo poze souvan', 'Questions fréquentes')}</h2>
            {[
              [
                t('Kijan pou m kòmanse?', 'Par où commencer ?'),
                t(
                  'Kòmanse ak bidjè nan nivo 0. Pratike sou papye, gade koreksyon an epi pase quiz la.',
                  'Commence par le budget au niveau 0. Exerce-toi sur papier, vérifie le corrigé et passe le quiz.',
                ),
              ],
              [
                t('Èske gen lajan reyèl?', 'Utilise-t-on de l’argent réel ?'),
                t(
                  'Non. Tout egzèsis yo fiktif. Pa gen depo, retrè, siyal oswa pwomès benefis. Ou ka pèdi tout kapital ou nan trading reyèl.',
                  'Non. Les exercices sont fictifs, sans dépôt, retrait, signal ou gain promis. En trading réel, tout le capital peut être perdu.',
                ),
              ],
              [
                t('Ki kote rezilta yo rete?', 'Où sont mes résultats ?'),
                t(
                  'Pratik la rete nan navigatè a. Pou valide nivo sou kont ou, konekte epi pran quiz verifye yo. Sètifika a se yon atestasyon entèn.',
                  'La pratique reste dans le navigateur. Connecte-toi et passe les quiz vérifiés pour valider les niveaux du compte. Le certificat est interne.',
                ),
              ],
              [
                t('E si entènèt la koupe?', 'Et en cas de coupure ?'),
                t(
                  'Telechaje kaye a pou w li 8 leson ak pratike san rezo. Mesaj, pri mache ak egzamen verifye mande entènèt.',
                  'Télécharge le cahier pour étudier les 8 niveaux sans réseau. Les messages, les cours de marché et les examens vérifiés nécessitent Internet.',
                ),
              ],
            ].map(([q, a]) => (
              <details key={q} className="border-t py-4">
                <summary className="cursor-pointer font-medium">{q}</summary>
                <p className="mt-3 max-w-2xl text-muted-foreground">{a}</p>
              </details>
            ))}
          </section>
        </div>
      </main>
      <footer className="border-t">
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-4 px-4 pt-6 text-sm text-primary underline"><Link href="/aprann-trading-an-kreyol">Aprann trading an kreyòl</Link><Link href="/formation-trading-haiti" lang="fr">Formation au trading en Haïti</Link></nav>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-5 py-8 text-sm">
          <Logo className="mr-auto" />
          <Link href="/legal/privacy">{t('Konfidansyalite', 'Confidentialité')}</Link>
          <Link href="/legal/terms">{t('Kondisyon', 'Conditions')}</Link>
          <Link href="/legal/risk">{t('Risk', 'Risques')}</Link>
          <a href="https://github.com/Kencycoeur17/trading-academy-haiti/issues">
            {t('Rapòte yon pwoblèm', 'Signaler un problème')}
          </a>
        </div>
      </footer>
    </>
  )
}
