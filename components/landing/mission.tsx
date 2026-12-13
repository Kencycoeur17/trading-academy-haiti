import { BookOpenCheck, PiggyBank, ShieldAlert, Smartphone } from 'lucide-react'

const points = [
  { icon: PiggyBank, title: 'Edikasyon finansye anvan', text: 'Bidjè, epay, fon ijans, dèt ak enflasyon an goud — anvan nou pale de mache.' },
  { icon: BookOpenCheck, title: 'Aprann ak egzèsis', text: 'Chak nivo gen objektif, eksplikasyon, egzèsis, koreksyon ak yon quiz ki valide pwogrè w.' },
  { icon: ShieldAlert, title: 'Pwoteje tèt ou', text: 'Rekonèt FOMO, Ponzi, fo mentò, fo aplikasyon ak arnaksyon WhatsApp/Telegram.' },
  { icon: Smartphone, title: 'Fèt pou telefòn Android', text: 'Lejè, enstalab, epi li kontinye mache lè entènèt la koupe.' },
]

export function Mission() {
  return (
    <section id="misyon" className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:px-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-sm font-medium text-primary">Misyon nou</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight">Konprann risk la anvan ou janm mete yon goud.</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Trading Academy Haïti se yon pwojè edikatif. Nou pa yon courtier, nou pa jere lajan, nou pa vann siyal. Objektif nou se pou chak elèv
            konprann kijan mache yo mache, ki risk ki genyen, ak kijan pou l pwoteje kapital li.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <div key={p.title} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
              <p.icon className="size-6 text-primary" aria-hidden="true" />
              <h3 className="font-medium">{p.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
