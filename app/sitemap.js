import { articles, blogPath } from '../blog/articles.js'
import { gymSoftwarePath, membershipFeesPath } from '../public-routes.js'
import { getHomeUrl } from '../site-url.js'

export const dynamic = 'force-static'

export default function sitemap() {
  const homeUrl = getHomeUrl()
  if (!homeUrl) return []
  return ['/', gymSoftwarePath, membershipFeesPath, '/blog', ...articles.map(({ slug }) => blogPath(slug))].map(path => ({
    url: new URL(path, homeUrl).href
  }))
}
