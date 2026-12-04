import { getHomeUrl } from '../site-url.js'

export const dynamic = 'force-static'

export default function robots() {
  const homeUrl = getHomeUrl()
  return {
    rules: { userAgent: '*', disallow: ['/api/', '/terminos-condiciones'] },
    ...(homeUrl && { sitemap: new URL('sitemap.xml', homeUrl).href })
  }
}
