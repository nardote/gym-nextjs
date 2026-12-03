// The public frontend origin is configured at build time.
export function getHomeUrl() {
  const url = URL.parse(process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? '')
  if (!url || !['https:', 'http:'].includes(url.protocol) ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    return null
  }
  return url.origin + '/'
}
