/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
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
