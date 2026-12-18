import { centerSignupSection } from './center-routes.js'

export const publicAccountPages = {
  login: {
    title: 'Iniciar sesión',
    description: 'Ingresá a Gimancio para gestionar tu centro de entrenamiento o consultar tus rutinas, clases y pagos como socio.'
  },
  [centerSignupSection]: {
    title: 'Crear cuenta para centro de entrenamiento',
    description: 'Registrá tu gimnasio gratis en Gimancio para organizar clases, gestionar cuotas y asignar rutinas a tus socios.'
  },
  'crear-cuenta-socio': {
    title: 'Crear cuenta para socios',
    description: 'Creá tu cuenta de socio en Gimancio para acceder a tus rutinas, reservar clases y consultar tus pagos.'
  }
}

export const features = [
  {
    slug: 'clientes-y-vencimientos',
    title: 'Clientes y vencimientos',
    description: 'Consultá qué membresías o servicios están vigentes o por vencer para cada persona.',
    icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8-8a4 4 0 0 1 0 8',
    link: 'Ver vencimientos'
  },
  {
    slug: 'control-de-cuotas',
    title: 'Pagos y membresías',
    description: 'Registrá pagos y consultá el historial de cada socio o cliente.',
    icon: 'M3 5h18v14H3zM3 10h18M7 15h4',
    link: 'Control de cuotas'
  },
  {
    slug: 'rutinas-de-entrenamiento',
    title: 'Rutinas de entrenamiento',
    description: 'Armá planes semanales para que cada persona pueda seguir su rutina desde el celular.',
    icon: 'M3 9v6m3-8v10m12-10v10m3-8v6M6 12h12',
    link: 'Ver una rutina'
  },
  {
    slug: 'mapa-muscular-interactivo',
    title: 'Mapa muscular interactivo',
    description: 'Tocá un músculo en la vista de frente o de espalda para filtrar ejercicios. También podés buscarlos por nombre.',
    icon: 'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 9l6 1h6l6-1M9 10l1 5-2 7m7-12-1 5 2 7M10 15h4',
    link: 'Explorar el mapa'
  },
  {
    slug: 'reservas-de-clases',
    title: 'Reservas de clases',
    description: 'Programá clases con horarios y cupos. Tus socios pueden reservar su lugar desde el celular.',
    icon: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5',
    link: 'Ver cómo reservar'
  },
  {
    slug: 'gimancio-rescate',
    title: 'Gimancio Rescate',
    description: 'Detectá qué socios bajaron su frecuencia de entrenamiento y contactalos por WhatsApp para ayudarlos a volver.',
    icon: 'M3 12h4l3-6 4 12 3-6h4M4 8a9 9 0 0 1 16 0M4 16a9 9 0 0 0 16 0',
    link: 'Conocer Rescate'
  },
]

export const featurePath = slug => '/funciones/' + slug
export const membershipFeesPath = featurePath('control-de-cuotas')
export const gymSoftwarePath = '/software-para-gimnasios'
