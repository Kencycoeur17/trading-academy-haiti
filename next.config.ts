import type {NextConfig} from 'next'
const config:NextConfig={
 async headers(){
  return ['academy-portal','app','api','notifications','connexion','certificat','kaye'].map(path=>({
   source:'/'+path+'/:path*',
   headers:[{key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'}]
  }))
 }
}
export default config
