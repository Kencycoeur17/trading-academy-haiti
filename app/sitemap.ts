import type {MetadataRoute} from 'next'
import {site,guides,guideLanguages} from '@/lib/discovery'
export default function sitemap():MetadataRoute.Sitemap {
 return [{url:site+'/'},...Object.values(guides).map(path=>({url:site+path,alternates:{languages:guideLanguages}}))]
}
