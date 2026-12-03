import { getHomeUrl } from '../site-url.js'

export const dynamic = 'force-static'

export default function sitemap() {
  const homeUrl = getHomeUrl()
  return homeUrl ? [{ url: homeUrl }] : []
}
