import type {MetadataRoute} from 'next'
import {site} from '@/lib/discovery'
export default function robots():MetadataRoute.Robots {
 return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/app/','/academy-portal','/notifications','/certificat/','/kaye','/connexion']},sitemap:site+'/sitemap.xml'}
}
