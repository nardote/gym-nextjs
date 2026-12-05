// The public frontend origin is configured at build time.
export function getHomeUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  const productionUrl = process.env.VERCEL_ENV === 'production' ? 'https://www.gimancio.com' : ''
  const url = URL.parse(configuredUrl || productionUrl)
  if (!url || !['https:', 'http:'].includes(url.protocol) ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    return null
  }
  return url.origin + '/'
}
