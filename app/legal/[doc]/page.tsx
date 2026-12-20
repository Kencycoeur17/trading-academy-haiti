import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LandingHeader } from '@/components/landing/landing-header'
import { LandingFooter } from '@/components/landing/landing-footer'

type Doc = { title: string; sections: { h: string; p: string }[] }

const DOCS: Record<string, Doc> = {
  privacy: {
    title: 'Politik konfidansyalite',
    sections: [
      { h: 'Envitasyon', p: 'Si w aksepte envitasyon an lè w enskri, nou konekte kont ou ak kont moun ki envite w la pou kalkile bonis XP. Moun sa a wè kantite kont enskri ak valide sèlman.' },
      { h: 'Kont elèv', p: 'Nou sere prenon, siyati, telefòn, imel ak pwogrè pou aksè, sipò ak sètifika. Resend resevwa imel la pou voye kòd verifikasyon. Kontak WhatsApp opsyonèl. Ou ka retire konsantman ou nan espas elèv la. Sètifika piblik la pa montre non ou.' },
      { h: 'Done nou kolekte', p: 'Nan mòd envite, nou pa kolekte okenn done sou sèvè. Pwogrè, jounal, nòt, bidjè ak sesyon Lab ou sove sèlman sou aparèy ou (IndexedDB nan navigatè a).' },
      { h: 'Kesyon prive', p: 'Pou elèv ki konekte, nou anrejistre kesyon, sijè, nivo, dat ak repons yo sou sèvè a ansanm ak idantifyan kont lan. Elèv la ak administrasyon an ka wè echanj la. Yon repons pou plizyè moun pa montre kesyon oswa non lòt elèv yo. Pa janm ekri PIN oswa done prive nan mesaj yo.' },
      { h: 'Kaye san entènèt', p: 'Kaye a gen leson piblik ak egzèsis. Dènye repons pratik yo ka rete nan navigatè a sou menm aparèy la, menm si plizyè moun sèvi avè l. Kaye a pa gen mesaj oswa sètifika.' },
      { h: 'Market Watch', p: 'Sèvè a mande pri piblik bay CoinGecko ak Coinbase san idantifyan kont elèv yo.' },
      { h: 'Sa nou pap janm mande', p: 'Nou pap janm mande w kle prive, fraz rekiperasyon (seed phrase), kòd OTP, modpas echanj, ni enfòmasyon bank. Si yon moun mande w sa nan non nou, se yon arnaksyon.' },
      { h: 'Efase done w', p: 'Pou efase rezilta pratik lokal yo, efase done sit la nan navigatè a. Efase fichye kaye ou telechaje a apa. Sa pa efase mesaj ak dosye ki sou sèvè a.' },
      { h: 'Minè', p: 'Platfòm nan edikatif. Nou pa kolekte laj egzak. Si ou gen mwens pase 18 an, nou rekòmande w aprann ak yon paran oswa yon pwofesè, epi pa janm ouvri yon kont trading reyèl.' },
    ],
  },
  terms: {
    title: 'Kondisyon itilizasyon',
    sections: [
      { h: 'Objektif', p: 'Trading Academy Haïti se yon platfòm edikatif. Li pa yon courtier, yon echanj, yon bank, ni yon konseye finansye.' },
      { h: 'Lajan fiktif', p: 'Tout balans, tranzaksyon ak rezilta nan aplikasyon an fiktif. Yo pa ka konvèti an lajan reyèl.' },
      { h: 'Pa gen konsèy', p: 'Okenn kontni pa yon rekòmandasyon pou achte, vann oswa kenbe yon aktif. Desizyon finansye reyèl se responsablite w sèlman.' },
      { h: 'Sètifika', p: 'Sètifika yo atèste yon fòmasyon entèn. Yo pa yon diplòm finansye agree.' },
      { h: 'Kòd sous', p: 'Kòd la disponib sou GitHub. Ou ka rapòte pwoblèm yo la.' },
    ],
  },
  risk: {
    title: 'Avètisman sou risk finansye',
    sections: [
      { h: 'Risk pèt', p: 'Trading, kriptomonnen ak pwodwi ak levye gen yon risk trè wo. Ou ka pèdi tout kapital ou, e pafwa plis lè gen levye.' },
      { h: 'Simulation ≠ reyalite', p: 'Simulateur a itilize done fiktif ak sipozisyon senplifye. Nan mache reyèl, frè, slippage, gap ak emosyon ka fè pèt yo pi gwo pase estimasyon yo.' },
      { h: 'Pèfòmans pase', p: 'Rezilta backtest ak simulation pa garanti okenn rezilta nan lavni.' },
      { h: 'Arnaksyon', p: 'Okenn moun pa ka garanti w yon rannman. Pwomès 2% pa jou, robo mirak, oswa "double lajan w" se siy arnaksyon.' },
    ],
  },
}

export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }))
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params
  return { title: DOCS[doc]?.title ?? 'Legal' }
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params
  const d = DOCS[doc]
  if (!d) notFound()
  return (
    <>
      <LandingHeader />
      <main id="main" className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 md:px-6">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Retounen
        </Link>
        <h1 className="text-balance text-3xl font-semibold tracking-tight">{d.title}</h1>
        {d.sections.map((s) => (
          <section key={s.h} className="flex flex-col gap-2">
            <h2 className="text-lg font-medium">{s.h}</h2>
            <p className="leading-relaxed text-muted-foreground">{s.p}</p>
          </section>
        ))}
      </main>
      <LandingFooter />
    </>
  )
}
