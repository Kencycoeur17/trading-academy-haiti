import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const faqs = [
  { q: 'Èske mwen ka fè lajan reyèl isit la?', a: 'Non. Tout lajan nan aplikasyon an fiktif. Pa gen depo, retrè, transfè, ni koneksyon ak yon wallet. Se yon zouti edikatif.' },
  { q: 'Èske nou bay siyal achte/vann?', a: 'Non. Nou pa bay siyal, rekòmandasyon envestisman, ni prediksyon. Nou anseye kijan pou w panse, pa kisa pou w achte.' },
  { q: 'Èske mwen bezwen yon kont?', a: 'Non. Mòd envite a mache san kont. Pwogrè w sove lokalman sou aparèy ou (IndexedDB).' },
  { q: 'Èske li mache san entènèt?', a: 'Wi. Apre premye vizit la, leson, simulateur, glosè, quiz ak jounal la mache ofline. Sèl Market Watch bezwen entènèt pou pri reyèl.' },
  { q: 'Èske sètifika a se yon diplòm ofisyèl?', a: 'Non. Li atèste yon fòmasyon entèn Trading Academy Haïti. Li pa yon diplòm finansye agree.' },
  { q: 'Mwen te itilize premye vèsyon an. Kisa k rive done mwen?', a: 'Lè ou louvri nouvo vèsyon an sou menm navigatè a, pwogrè w, jounal ou, nòt ou ak sesyon Lab ou transfere otomatikman.' },
]

export function Faq() {
  return (
    <section id="faq" className="border-b border-border">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-16 md:px-6">
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Kesyon yo poze souvan</h2>
        <Accordion type="single" collapsible>
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
