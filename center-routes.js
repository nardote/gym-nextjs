export const centerSignupSection = 'crear-cuenta-centro-de-entrenamiento'
export const centersSection = 'centros-de-entrenamiento'
export const myCentersSection = 'mis-centros-de-entrenamiento'

export const centerSignupUrl = '/' + centerSignupSection
export const myCentersUrl = '/' + myCentersSection
export const gymUrl = gymId => '/' + centersSection + '/' + gymId
export const customerGymUrl = gymId => myCentersUrl + '/' + gymId

const legacyCenters = {
  gimnasios: centersSection,
  'mis-gimnasios': myCentersSection
}
const accountSections = new Set([
  centersSection, myCentersSection, 'perfil', 'configuracion', 'actividad',
  'editar-plan', 'registrar-pago', 'historial-pagos'
])

export function centerRedirects() {
  return [
    { source: '/crear-cuenta-gimnasio', destination: centerSignupUrl, permanent: true },
    ...Object.entries(legacyCenters).map(([from, to]) => ({
      source: '/' + from + '/:path*',
      destination: '/' + to + '/:path*',
      permanent: true
    }))
  ]
}

export function loginReturnPath(value, gyms) {
  if (typeof value !== 'string' || /[\\\u0000-\u001f\u007f]/.test(value)) return null
  const match = /^\/([^/?#]+)(?=[/?#]|$)/.exec(value)
  if (!match) return null
  const section = Object.hasOwn(legacyCenters, match[1]) ? legacyCenters[match[1]] : match[1]
  const rest = value.slice(match[0].length)
  const gymId = section === centersSection && /^\/([a-f0-9]{24})(?=[/?#]|$)/i.exec(rest)?.[1].toLowerCase()
  if (gymId && gyms && !gyms.some(gym =>
    String(gym._id) === gymId && (gym.role === 'administrador' || gym.role === 'operador')
  )) return null
  return accountSections.has(section) ? '/' + section + rest : null
}
