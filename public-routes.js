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

export const membershipFeesPath = '/funciones/control-de-cuotas'
export const gymSoftwarePath = '/software-para-gimnasios'
