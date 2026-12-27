import HomePage from '@/components/home-page'
import {site} from '@/lib/discovery'
export const metadata={alternates:{canonical:site+'/'},openGraph:{title:'Trading Academy Haïti · Aprann trading an kreyòl',url:site+'/',type:'website',images:[site+'/icon-512.png']}}
export default function Page(){
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'Trading Academy Haïti',url:site+'/',inLanguage:['ht','fr']})}}/><HomePage/></>
}
