import { articles, blogPath } from '../blog/articles.js'
import { gymSoftwarePath, features, featurePath, publicAccountPages } from '../public-routes.js'
import { getHomeUrl } from '../site-url.js'

export const dynamic = 'force-static'

export default function sitemap() {
  const homeUrl = getHomeUrl()
  if (!homeUrl) return []
  const accountPaths = Object.keys(publicAccountPages).map(section => '/' + section)
  return ['/', '/demo', ...accountPaths, gymSoftwarePath, ...features.map(({ slug }) => featurePath(slug)), '/blog', ...articles.map(({ slug }) => blogPath(slug))].map(path => ({
    url: new URL(path, homeUrl).href
  }))
}
