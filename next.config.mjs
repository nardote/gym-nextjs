import { centerRedirects, centersSection, myCentersSection } from './center-routes.js'

/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/logo-gimancio.png',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=300, must-revalidate' }]
      },
      {
        source: '/home/:asset([a-z0-9-]+).webp',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, must-revalidate' }]
      }
    ]
  },
  async redirects() {
    return [...centerRedirects(), { source: '/crear-cuenta-cliente', destination: '/crear-cuenta-socio', permanent: true }]
  },
  async rewrites() {
    return {
      fallback: [
        { source: '/' + centersSection + '/:path*', destination: '/panel' },
        { source: '/' + myCentersSection + '/:gymId/:path*', destination: '/panel' },
        { source: '/acceso/google/:status', destination: '/panel' }
      ]
    }
  }
}

export default config
