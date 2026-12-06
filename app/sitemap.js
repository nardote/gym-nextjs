import { articles, blogPath } from '../blog/articles.js'
import { getHomeUrl } from '../site-url.js'

export const dynamic = 'force-static'

export default function sitemap() {
  const homeUrl = getHomeUrl()
  if (!homeUrl) return []
  return ['/', '/blog', ...articles.map(({ slug }) => blogPath(slug))].map(path => ({
    url: new URL(path, homeUrl).href
  }))
}
