import { useEffect, useRef } from 'react'
import { useLanguage } from './language.jsx'
import { myCentersSection, myCentersUrl } from './center-routes.js'

const workout = [
  ['.workout-weeks', 'Semanas', 'Elegí la semana o agregá una nueva. También podés copiar la semana seleccionada.', 'Weeks', 'Select, add or duplicate a week.'],
  ['.workout-sources', 'Ejercicios', 'Buscá en el catálogo o agregá un ejercicio manual. Definí los días, las series, las repeticiones y la carga.', 'Exercises', 'Search the catalog or add an exercise manually, then set its days, sets, reps and load.']
]
const coverage = [
  ['main .coverage-editor', 'Opción de pago', 'Editá el nombre, la descripción, la duración y el precio.', 'Payment option', 'Edit the name, description, duration and price.'],
  ['main .class-schedule', 'Clases semanales', 'Elegí los días, el horario y el cupo de cada clase. Usá Agregar clase para definir otro horario.', 'Weekly classes', 'Set the days, time and capacity for each class. Use Add class to define another time.'],
  ['main .coverage-editor form > .actions', 'Guardar', 'Aplicá los cambios y volvé a Opciones de pago.', 'Save', 'Apply your changes and return to Payment options.']
]

const tours = {
  home: [
    ['.home-actions', 'Empezá gratis', 'Creá la cuenta de tu centro de entrenamiento o consultá las funciones de Gimancio.', 'Get started', 'Create your training center account or explore Gimancio features.'],
    ['.home-login', 'Iniciar sesión', 'Entrá a tu cuenta para acceder a tu centro de entrenamiento.', 'Sign in', 'Sign in to access your training center.'],
    ['#plan', 'Plan gratuito', 'Revisá qué incluye el plan para empezar.', 'Free plan', 'See what is included in the plan to get started.']
  ],
  'verificar-correo': [
    ['.verify-email-button', 'Verificar correo', 'Confirmá el correo de tu cuenta con este botón.', 'Verify email', 'Use this button to confirm your account email.']
  ],
  management: [
    ['.training center-picker', 'Centro de entrenamiento', 'Cambiá el centro de entrenamiento que estás gestionando.', 'Training center', 'Switch the training center you are managing.'],
    ['.filters input[type="search"]', 'Buscar socios', 'Escribí al menos dos caracteres del nombre o correo para encontrar un socio.', 'Search members', 'Enter at least two characters of a name or email to find a member.'],
    ['.filters select', 'Estado', 'Filtrá los resultados según la vigencia de los pagos.', 'Status', 'Filter the results by payment status.'],
    ['main .heading .actions > button', 'Vincular cliente', 'Agregá un socio a este centro de entrenamiento por correo electrónico.', 'Link client', 'Add a member to this training center by email.'],
    ['main a[href$="/plantillas"]', 'Plantillas de rutinas', 'Creá rutinas reutilizables para asignarlas a tus socios.', 'Workout templates', 'Create reusable routines to assign to members.'],
    [`main .heading a[href="${myCentersUrl}"]`, 'Mis centros de entrenamiento', 'Consultá tus pagos y rutinas en los centros de entrenamiento a los que estás vinculado como socio.', 'My training centers', 'Review your payments and workouts at the training centers where you are a member.'],
    ['main .member-capacity', 'Cupo de socios', 'Compará la cantidad de socios vinculados con el límite del plan y revisá cómo recuperar el acceso a la gestión.', 'Member capacity', 'Compare your member count with the plan limit and see how to restore access to gym management.']
  ],
  configuracion: [
    ['main a[href$="/configuracion/actividad"]', 'Actividad', 'Abrí el registro de eventos del centro de entrenamiento.', 'Activity', 'Open the training center event log.'],
    ['.settings-grid .member-capacity', 'Cantidad de socios', 'Consultá cuántos socios están vinculados y el límite de tu plan.', 'Member count', 'See how many members are linked and what your plan allows.'],
    ['.settings-grid .settings-card:not(.member-capacity)', 'Datos del centro de entrenamiento', 'Cambiá el nombre, la moneda, la dirección y el logo del centro de entrenamiento.', 'Training center details', 'Change the training center name, currency, address and logo.'],
    ['#opciones-de-pago', 'Opciones de pago', 'Administrá membresías, actividades y sus agendas. Las opciones desactivadas aparecen en Archivados.', 'Payment options', 'Manage memberships, activities and schedules. Disabled options are listed under Archived.'],
    ['.operator-settings', 'Operadores', 'Revisá quiénes tienen acceso como operadores y agregá nuevos.', 'Operators', 'See who has operator access and add new operators.']
  ],
  'configuracion/actividad': [
    ['.stats-filters', 'Filtros de actividad', 'Elegí las fechas y el tipo de actividad para filtrar el gráfico y el registro a la vez.', 'Activity filters', 'Choose dates and an activity type to filter both the chart and the log.'],
    ['.stats-chart-container', 'Actividad por fecha', 'Cada barra corresponde a una fecha del rango. Seleccionala para ver los eventos de ese día. Tocala de nuevo para quitar ese filtro.', 'Activity by date', 'Each bar represents a date in the range. Select it to view that date’s events. Select it again to clear the filter.'],
    ['.activity-card', 'Registro del centro de entrenamiento', 'Los eventos aparecen del más reciente al más antiguo.', 'Training center log', 'Events are listed from newest to oldest.']
  ],
  'configuracion/editar-pago': coverage,
  'configuracion/clases': coverage.slice(1),
  perfil: [
    ['.profile-photo-picker', 'Foto de perfil', 'Tocá la foto para elegir una imagen para tu avatar.', 'Profile photo', 'Select your photo to choose an image for your avatar.'],
    ['.profile-fields', 'Datos personales', 'Actualizá tu nombre, teléfono e idioma. Guardá para aplicar los cambios.', 'Personal details', 'Update your name, phone and language. Save to apply your changes.'],
    ['main a[href="/actividad"]', 'Actividad', 'Consultá tus pagos y el historial de tus rutinas.', 'Activity', 'Review your payments and workout history.']
  ],
  [myCentersSection]: [
    ['.customer-training centers', 'Mis centros de entrenamiento', 'Elegí un centro de entrenamiento para ver tus pagos, su vigencia y el plan de entrenamiento.', 'My training centers', 'Choose a training center to see your payments, their status and your training plan.'],
    ['.customer-empty', 'Centros de entrenamiento vinculados', 'Tu centro de entrenamiento puede vincularte con el correo de tu cuenta.', 'Linked training centers', 'Your training center can link you using your account email.']
  ],
  'customer-detail': [
    ['main .heading .actions', 'Tu rutina', 'Consultá tu plan o iniciá la rutina del día, ejercicio por ejercicio.', 'Your routine', 'View your plan or start today’s routine, one exercise at a time.'],
    ['main a[href$="/reservar"]', 'Reservar lugar', 'Consultá la agenda de clases del centro de entrenamiento.', 'Reserve a spot', 'Browse the training center’s class schedule.'],
    ['.workout-activity', 'Calendario de entrenamiento', 'Revisá qué días registraste actividad en este centro de entrenamiento.', 'Training calendar', 'See which days you logged activity at this training center.'],
    ['.customer-payment-grid', 'Tus pagos', 'Consultá qué membresías y actividades tenés pagadas y cuándo vencen.', 'Your payments', 'See which memberships and activities you paid for and when they expire.']
  ],
  reservar: [
    ['.class-agenda-list', 'Agenda de clases', 'Elegí una actividad para ver sus clases desde hoy hasta dentro de una semana.', 'Class schedule', 'Choose an activity to see its classes from today through one week ahead.']
  ],
  rutina: [
    ['.current-exercise, .workout-celebration', 'Rutina del día', 'Seguí el ejercicio indicado y consultá sus series, repeticiones, peso e indicaciones.', 'Today’s routine', 'Follow the displayed exercise and review its sets, reps, weight and instructions.'],
    ['.guided-workout-footer', 'Continuar', 'Avanzá al siguiente ejercicio o finalizá la rutina en el último paso.', 'Continue', 'Advance to the next exercise or finish the workout at the last step.']
  ],
  actividad: [
    ['.activity-filter', 'Tipo de actividad', 'Elegí si querés ver pagos, rutinas iniciadas o rutinas completadas.', 'Activity type', 'Choose to see payments, started workouts or completed workouts.'],
    ['.activity-card', 'Historial', 'Revisá tus movimientos del más reciente al más antiguo.', 'History', 'Review your activity from newest to oldest.']
  ],
  clientes: [
    ['.client-menu', 'Acciones del socio', 'Usá este menú para editar el plan, registrar un pago o consultar el historial.', 'Member actions', 'Use this menu to edit the plan, record a payment or review payment history.'],
    ['.client-sheet-content article', 'Datos del socio', 'Consultá su correo y el estado de sus coberturas.', 'Member details', 'See the member’s email and the status of their payment coverage.'],
    ['[data-help="payment-history"]', 'Historial de pagos', 'Consultá las fechas, importes y quién registró cada pago.', 'Payment history', 'Review the dates, amounts and who recorded each payment.'],
    ['.client-action-page select[name="coverageId"]', 'Registrar pago', 'Elegí la cobertura, revisá las fechas y registrá el importe pagado.', 'Record payment', 'Choose a coverage, review the dates and record the amount paid.'],
    ...workout
  ],
  estadisticas: [
    ['#statistics-revenue', 'Recaudación', 'Revisá los ingresos mensuales agrupados por moneda.', 'Revenue', 'Review monthly income grouped by currency.'],
    ['.stats-filters', 'Filtros de actividad', 'Elegí un rango de fechas y el tipo de actividad que querés analizar.', 'Activity filters', 'Choose a date range and the activity type to analyze.'],
    ['#statistics-members', 'Altas y vencimientos', 'Consultá los nuevos socios y los vencimientos del mes seleccionado.', 'New members and expirations', 'See new members and expirations for the selected month.']
  ],
  plantillas: [
    ['.workout-template-library', 'Biblioteca de rutinas', 'Creá una plantilla o elegí una existente para actualizar sus ejercicios.', 'Workout library', 'Create a template or select an existing one to update its exercises.'],
    ...workout
  ],
  'plantillas/nueva': [
    ['.workout-template-form', 'Crear plantilla', 'Dale un nombre a la plantilla y continuá para cargar los ejercicios.', 'Create template', 'Name the template and continue to add exercises.'],
    ...workout
  ],
  planes: [
    ['.subscription-plans', 'Planes mensuales', 'Compará el cupo y el precio de los planes disponibles.', 'Monthly plans', 'Compare the capacity and price of the available plans.'],
    ['main a[href$="/contacto"]', 'Consultar por un plan', 'Enviá una consulta si necesitás ayuda para elegir un plan.', 'Ask about a plan', 'Send an inquiry if you need help choosing a plan.']
  ],
  'planes/contacto': [
    ['.subscription-contact form', 'Formulario de contacto', 'Ingresá tus datos y cuántos socios necesitás gestionar.', 'Contact form', 'Enter your contact details and the number of members you need to manage.']
  ]
}

const navigation = [
  ['header a[href$="/configuracion"]', 'Configuración', 'Administrá los datos del centro de entrenamiento, las opciones de pago y los operadores.', 'Settings', 'Manage training center details, payment options and operators.'],
  ['header a[href$="/estadisticas"]', 'Estadísticas', 'Consultá la recaudación, actividad, altas y vencimientos.', 'Statistics', 'Review revenue, activity, registrations and expirations.'],
  ['header a[href="/perfil"]', 'Mi perfil', 'Abrí tu perfil para actualizar tus datos personales.', 'My profile', 'Open your profile to update your personal details.']
]

function WelcomeDialog({ english, onStart, onHideWelcome }) {
  const dialog = useRef(null)
  const optOut = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])

  function dismiss() {
    const hide = optOut.current.checked
    dialog.current.close()
    if (hide) onHideWelcome()
  }

  return <dialog ref={dialog} className="welcome-dialog" aria-labelledby="welcome-title"
    aria-describedby="welcome-question" onCancel={event => {
      event.preventDefault()
      dismiss()
    }}>
    <h2 id="welcome-title">{english ? 'Welcome to Gimancio!' : '¡Te damos la bienvenida a Gimancio!'}</h2>
    <p id="welcome-question">{english ? 'Would you like a guided tour of Gimancio?' : '¿Querés ayuda para conocer Gimancio?'}</p>
    <label className="checkbox-field">
      <input type="checkbox" ref={optOut} />
      {english ? 'Don’t show again' : 'No volver a mostrar'}
    </label>
    <div className="actions">
      <button type="button" className="secondary" onClick={dismiss}>{english ? 'Not now' : 'Ahora no'}</button>
      <button type="button" onClick={() => {
        dismiss()
        onStart()
      }}>{english ? 'Yes, show me around' : 'Sí, iniciar ayuda'}</button>
    </div>
  </dialog>
}

export default function PageHelp({ page, includeHeader = false, welcomeUserId, onHideWelcome }) {
  const { language } = useLanguage()
  const tour = useRef(null)
  const pendingTour = useRef(null)
  useEffect(() => () => {
    pendingTour.current = null
    tour.current?.destroy()
  }, [page])

  const english = language === 'en'
  const label = english ? 'Help for this page' : 'Ayuda de esta página'

  async function start() {
    if (pendingTour.current || tour.current?.isActive()) return
    const loading = Promise.all([import('driver.js'), import('driver.js/dist/driver.css')])
    pendingTour.current = loading
    let driver
    try {
      const [module] = await loading
      driver = module.driver
    } catch (error) {
      console.error('Could not load the guided tour', error)
      return
    } finally {
      if (pendingTour.current === loading) pendingTour.current = null
      else driver = undefined
    }
    if (!driver) return
    const pageSteps = tours[page] ?? []
    const availableSteps = includeHeader ? [...pageSteps, ...navigation] : pageSteps
    const steps = availableSteps.flatMap(([selector, title, description, englishTitle, englishDescription]) => {
      const element = document.querySelector(selector)
      if (!element?.getClientRects().length) return []
      return [{ element, popover: { title: english ? englishTitle : title, description: english ? englishDescription : description } }]
    })
    if (!steps.length) steps.push({
      element: document.querySelector('main h1') ?? undefined,
      popover: {
        title: label,
        description: english ? 'Use the header to navigate, or return to the previous page.' : 'Usá el encabezado para navegar o volvé a la página anterior.'
      }
    })

    tour.current = driver({
      steps, showProgress: steps.length > 1, disableActiveInteraction: true,
      animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      popoverClass: 'gimancio-help-popover',
      progressText: english ? '{{current}} of {{total}}' : '{{current}} de {{total}}',
      nextBtnText: english ? 'Next' : 'Siguiente',
      prevBtnText: english ? 'Back' : 'Anterior',
      doneBtnText: english ? 'Done' : 'Listo',
      closeBtnLabel: english ? 'Close help' : 'Cerrar ayuda'
    })
    tour.current.drive()
  }

  return <><button type="button" className="header-icon-link header-icon-button page-help-button"
    aria-label={label} title={label} onClick={start}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.9 2.1c-1 .6-1.4 1.2-1.4 2.4m0 2.8h.01" />
    </svg>
  </button>
    {welcomeUserId && <WelcomeDialog key={welcomeUserId} english={english} onStart={start} onHideWelcome={onHideWelcome} />}
  </>
}
