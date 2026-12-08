import { request as httpsRequest } from 'node:https'

const backend = new URL('https://gimancio-backend-362226034021.southamerica-east1.run.app')
const requestHeaders = [
  'accept', 'content-length', 'content-type', 'cookie', 'x-request-id', 'x-signature'
]
const responseHeaders = [
  'content-type', 'content-length', 'content-encoding', 'cache-control',
  'location', 'set-cookie', 'x-content-type-options'
]

// Conditional requests are forwarded only for the authenticated image routes.
const privateImagePath = /^\/api\/(?:profile\/photo|gyms\/[^/]+\/(?:logo|members\/[^/]+\/photo))\/?$/i
const imageResponseHeaders = ['etag', 'vary']

export const config = { api: { bodyParser: false, responseLimit: false } }

export default function proxy(req, res) {
  const pathname = req.url.split('?')[0]
  const health = pathname === '/api/health' && req.method === 'GET'
  const isWebhook = pathname === '/api/subscriptions/webhook'
  const privateImage = privateImagePath.test(pathname) && (req.method === 'GET' || req.method === 'HEAD')

  const origin = req.headers.origin
  const protocol = req.headers['x-forwarded-proto'] ?? 'http'

  if (req.method === 'POST' && !isWebhook && origin && origin !== protocol + '://' + req.headers.host) {
    return res.status(403).json({ error: 'Origen inválido.' })
  }

  const headers = Object.fromEntries(
    requestHeaders.filter(name => req.headers[name] !== undefined).map(name => [name, req.headers[name]])
  )
  if (privateImage && req.headers['if-none-match'] !== undefined) {
    headers['if-none-match'] = req.headers['if-none-match']
  }
  if (origin) headers.origin = backend.origin

  return new Promise(resolve => {
    res.once('close', resolve)
    res.once('finish', resolve)
    const path = health ? '/api/auth/google/status' : req.url
    const upstream = httpsRequest(backend, { method: req.method, path, headers }, response => {
      if (health && response.statusCode === 200) {
        response.resume()
        res.setHeader('Cache-Control', 'no-store')
        res.status(200).json({ ok: true })
        return
      }
      res.statusCode = response.statusCode
      for (const name of privateImage ? [...responseHeaders, ...imageResponseHeaders] : responseHeaders) {
        if (response.headers[name] !== undefined) res.setHeader(name, response.headers[name])
      }
      if (health) res.setHeader('Cache-Control', 'no-store')
      if (response.statusCode === 304) {
        response.resume()
        res.end()
        return
      }
      response.once('error', error => res.destroy(error))
      response.pipe(res)
    })
    upstream.setTimeout(15000, () => upstream.destroy(new Error('API timeout')))
    res.once('close', () => upstream.destroy())
    upstream.once('error', error => {
      if (res.headersSent) res.destroy(error)
      else if (!res.destroyed) res.status(502).json({ error: 'No se pudo conectar con el servidor. Intentá de nuevo.' })
    })
    req.pipe(upstream)
  })
}
