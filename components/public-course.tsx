import Link from 'next/link'
import {guides,site,guideLanguages} from '@/lib/discovery'
const copy={
 ht:{
 title:'Aprann trading an kreyòl ayisyen gratis',
 description:'Trading Academy Haïti ede debitan konprann mache yo, kalkile frè ak pèt epi pratike ak lajan fiktif sou telefòn yo.',
 sections:[
 ['Èske m bezwen kapital pou m kòmanse?', 'Non. Ou ka kreye yon kont gratis sou telefòn ou. Tout egzèsis yo fèt ak lajan fiktif. Ou pa bezwen fè depo ni konekte yon bous kripto.'],
 ['Ki sa trading ye?', 'Se lè yon moun achte epi vann sou yon mache kote pri yo ka monte oswa desann. Menm si pri a monte, frè yo ka fè w pèdi lajan.'],
 ['Yon egzèsis ak 1 000 goud', 'Imajine ou achte yon atik pou 1 000 goud epi ou revann li pou 1 050 goud. Ou peye 30 goud frè chak fwa. Konbyen ou rete kòm benefis?'],
 ['Ann verifye repons lan', '1 050 − 1 000 − 30 − 30 = −10 goud. Ou pèdi 10 goud. Fòk ou vann pou 1 060 goud pou w kouvri tout depans yo.'],
 ['Kijan kou yo mache?', 'Gen 8 nivo. Kòmanse ak bidjè ak ekonomi, apre sa etidye mache, kriptomonnen, grafik, analiz, jesyon risk ak sikoloji. Fini ak similasyon. Sèvi ak quiz yo pou verifye sa w konprann.'],
 ['Èske gen siyal pou achte oswa vann?', 'Non. Akademi an se yon espas pou aprann. Nou pa bay siyal ni garanti benefis.']
 ],cta:'Kreye kont gratis mwen'},
 fr:{
 title:'Formation gratuite au trading en Haïti',
 description:'Trading Academy Haïti propose aux debitants un parcours en créole haïtien et en français, avec quiz et simulations sur téléphone.',
 sections:[
 ['Faut-il un capital pour apprendre ?', 'Non. Crée un compte gratuit depuis ton téléphone. Les exercices utilisent de l’argent fictif. Aucun dépôt ni portefeuille crypto ne sont nécessaires.'],
 ['Qu’est-ce que le trading ?', 'Il consiste à acheter et vendre sur un marché où les prix varient. Une hausse de prix ne suffit pas toujours à couvrir les frais.'],
 ['Exercice avec 1 000 gourdes', 'Tu achètes un article pour 1 000 HTG et tu le revends 1 050 HTG. Tu paies 30 HTG de frais à l’achat et autant à la vente. Quel est ton résultat net ?'],
 ['Vérifie ton calcul', '1 050 − 1 000 − 30 − 30 = −10 HTG. Tu perds 10 gourdes. Il faudrait revendre à 1 060 HTG pour couvrir les coûts.'],
 ['Comment se déroule la formation ?', 'Les huit niveaux couvrent le budget et l’épargne, les marchés, les cryptomonnaies, les graphiques, l’analyse, la gestion des risques, la psychologie et la simulation. Des quiz permettent de vérifier tes acquis.'],
 ['Y a-t-il des signaux de trading ?', 'Non. La plateforme est éducative. Elle ne fournit aucun signal d’achat ou de vente et ne promet aucun rendement.']
 ],cta:'Créer mon compte gratuit'}
}
type Lang=keyof typeof copy
export function guideMeta(lang:Lang){
 const {title,description}=copy[lang]
 return {title,description,alternates:{canonical:site+guides[lang],languages:guideLanguages}}
}
export function PublicCourse({lang}:{lang:Lang}){
 const {title,description,sections,cta}=copy[lang]
 const data={'@context':'https://schema.org','@type':'Course',name:title,description,url:site+guides[lang],inLanguage:['ht','fr'],isAccessibleForFree:true,provider:{'@type':'EducationalOrganization',name:'Trading Academy Haïti',url:site+'/'}}
 return <main lang={lang} className="mx-auto max-w-3xl space-y-8 px-5 py-10">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data)}}/>
 <nav className="flex flex-wrap justify-between gap-4 text-sm"><Link href="/">Trading Academy Haïti</Link><Link className="underline" href={lang==='ht'?guides.fr:guides.ht}>{lang==='ht'?'Français':'Kreyòl'}</Link></nav>
 <h1 className="text-4xl font-semibold tracking-tight">{title}</h1><p className="text-lg">{description}</p>
 {sections.map(([heading,body],i)=><section key={heading} className={i===2?'rounded-2xl border bg-card p-5':''}><h2 className="mb-2 text-xl font-semibold">{heading}</h2><p className="leading-7">{body}</p></section>)}
 <Link className="inline-block rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground" href="/app/enskripsyon">{cta}</Link>
 </main>
}
