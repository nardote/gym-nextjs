/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: '/crear-cuenta-cliente', destination: '/crear-cuenta-socio', permanent: true }]
  },
  async rewrites() {
    return {
      fallback: [
        { source: '/gimnasios/:gymId/:path*', destination: '/panel' },
        { source: '/mis-gimnasios/:gymId/:path*', destination: '/panel' },
        { source: '/acceso/google/:status', destination: '/panel' }
      ]
    }
  }
}

export default config
