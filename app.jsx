import { MemberAvatar, MemberHeading } from './member-heading.jsx'
import Retention, { RetentionAlert } from './retention.jsx'
import { clearRetention } from './retention.js'
import { LoadingSkeleton } from './loading-skeleton.jsx'
import MemberImport from './member-import.jsx'
import LoadingStatus from './loading-status.jsx'
import PageHelp from './page-help.jsx'
import HomeHeader from './home-header.jsx'
import { publicAccountPages } from './public-routes.js'
import PublicFooter from './public-footer.jsx'
import MemberSearch from './member-search.jsx'
import { selectMemberList } from './member-list.js'
import { clearFieldError, showFieldError, ValidatedForm } from './form-validation.jsx'
import { newPasswordHint, newPasswordRules } from './form-validation.jsx'
import { useToast } from './toast.jsx'
import BrandMark, { GymLogo, PageTitle } from './brand-mark.jsx'
import { useLanguage } from './language.jsx'
import { useEffect, useId, useRef, useState } from 'react'
import Head from 'next/head'
import Workout from './workout.jsx'
import WorkoutActivity from './workout-activity.jsx'
import GymStatistics from './gym-statistics.jsx'
import StaffClassAgenda from './staff-class-agenda.jsx'
import PersonIcon from './person-icon.jsx'
import GymLocation from './gym-location.jsx'
import Profile, { preparePhoto } from './profile.jsx'
import WorkoutTemplates, { NewWorkoutTemplate } from './workout-templates.jsx'

import { centerSignupSection, centerSignupUrl, centersSection, customerGymUrl, gymUrl, loginReturnPath, myCentersSection, myCentersUrl } from './center-routes.js'

const googleMessages = {
  failed: 'No se pudo ingresar con Google. Volvé a intentarlo con una cuenta de Gmail o Google Workspace.',
  cancelled: 'Se canceló el ingreso con Google.',
  'member-cancelled': 'Se canceló el ingreso con Google.',
  'member-failed': 'La cuenta de Google debe tener el mismo correo que usás en Gimancio.',
  'member-unavailable': 'El ingreso con Google no está disponible.',
  unavailable: 'El ingreso con Google no está disponible.'
}
function readGoogleNotice() {
  if (window.location.pathname === centerSignupUrl) {
    const status = new URLSearchParams(window.location.search).get('google')
    if (Object.hasOwn(googleMessages, status)) {
      window.history.replaceState(null, '', centerSignupUrl)
      return googleMessages[status]
    }
  }
  const match = /^\/acceso\/google\/(failed|cancelled|unavailable)\/?$/.exec(window.location.pathname)
  if (!match) return ''
  const next = loginReturnPath(sessionStorage.getItem('googleLoginReturn'))
  sessionStorage.removeItem('googleLoginReturn')
  window.history.replaceState(null, '', next ? '/login?' + new URLSearchParams({ next }) : '/login')
  return googleMessages[match[1]]
}

const clientUrl = (gymId, clientId) => gymUrl(gymId) + '/clientes/' + clientId
const coverageToastKey = gymId => 'gimancio-coverage-toast:' + gymId
const memberImportPath = gymId => gymUrl(gymId) + '/configuracion/importar-socios'
const paymentSettingsPath = gymId => gymUrl(gymId) + '/configuracion#opciones-de-pago'
const coverageUrl = (gymId, coverageId) => gymUrl(gymId) + '/configuracion/opciones-de-pago/' + coverageId
const classAgendaUrl = gymId => customerGymUrl(gymId) + '/reservar'

const currencyFormat = (currency, locale = 'es-AR') => new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'code' })
const fractionalDigits = formatter => formatter.resolvedOptions().maximumFractionDigits
function formatAmount(payment, locale, t) {
  if (payment.amount_minor === null) return t('Sin importe registrado')
  const format = currencyFormat(payment.currency, locale)
  return format.format(payment.amount_minor / 10 ** fractionalDigits(format))
}
const kinds = { membresia: 'Membresía', actividad: 'Actividad' }
const classPeriods = { week: 'Por semana', month: 'Por mes' }
const classDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const paymentKind = (item, t) => t(item.withSchedule || item.schedule?.length ? 'Actividad con agenda' : kinds[item.kind]) + (item.requires_membership ? t(' · Requiere membresía') : '')
const statuses = ['Por vencer', 'Vencido', 'Vigente', 'Sin pagos', 'Programado']
const formatDate = date => date.split('-').reverse().join('/')
const formValues = event => Object.fromEntries(new FormData(event.currentTarget))

const usageMeasurementId = 'G-0QN10V3MD9'
const usageContext = {
  page_location: 'https://www.gimancio.com/panel',
  page_referrer: '',
  page_title: 'Gimancio'
}
let usageTagInitialized = false

function trackUsage(eventName, eventCallback) {
  if (window.location.origin !== 'https://www.gimancio.com') return

  const layer = window.gimancioUsageLayer ??= []
  function gtag() { layer.push(arguments) }

  if (!usageTagInitialized) {
    usageTagInitialized = true
    gtag('js', new Date())
    gtag('config', usageMeasurementId, {
      ...usageContext,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    })
    const script = document.createElement('script')
    script.async = true
    script.referrerPolicy = 'no-referrer'
    script.src = `https://www.googletagmanager.com/gtag/js?id=${usageMeasurementId}&l=gimancioUsageLayer`
    document.head.appendChild(script)
  }

  gtag('event', eventName, {
    ...usageContext,
    send_to: usageMeasurementId,
    ...(eventCallback && { event_callback: eventCallback, event_timeout: 750 })
  })
}

async function api(path, data) {
  const options = data === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }
  const response = await fetch('/api/' + path, options)
  const result = await response.json().catch(() => null)
  if (result?.sessionEnded) {
    await clearRetention()
    const { pathname, search, hash } = window.location
    if (pathname !== '/login' && !signupKinds[readRoute().section]) {
      const next = response.status === 401 ? loginReturnPath(pathname + search + hash) : null
      window.location.replace(next ? '/login?' + new URLSearchParams({ next }) : '/login')
    }
  }
  if (!response.ok || result === null) {
    const message = result?.error ?? 'El servidor no devolvió una respuesta válida. Volvé a intentarlo.'
    throw Object.assign(new Error(message), {
      status: response.status, field: result?.field, termsVersion: result?.termsVersion, language: result?.language
    })
  }
  if (data !== undefined && window.location.origin === 'https://www.gimancio.com') {
    if (path === 'users' && data.role === 'cliente') trackUsage('member_added')
    if (path === 'profile') trackUsage('user_profile_updated')
    if (path === 'gyms/settings') trackUsage('gym_settings_updated')
    if (path === 'users/unlink') {
      // The caller immediately navigates away, so give the tag time to send the event.
      await new Promise(resolve => {
        const timer = window.setTimeout(resolve, 750)
        trackUsage('member_removed', () => {
          window.clearTimeout(timer)
          resolve()
        })
      })
    }
  }
  return result
}

function HeaderAvatar({ version }) {
  const [unavailable, setUnavailable] = useState(false)
  return <span className="header-avatar" aria-hidden="true">
    {!unavailable
      ? <img src={'/api/profile/photo?v=' + version} alt="" onError={() => setUnavailable(true)} />
      : <PersonIcon />}
  </span>
}

function ClientRow({ client, gymId }) {
  const { t, locale } = useLanguage()
  const [recentCheckIn, setRecentCheckIn] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [checkingIn, setCheckingIn] = useState(false)
  const checkInRequest = useRef(null)
  const lastCheckIn = [recentCheckIn, client.lastCheckIn].filter(Boolean).sort().at(-1)
  const current = client.periods.filter(period => period.status === 'Vigente' || period.status === 'Por vencer')
  const membership = current.some(period => period.kind === 'membresia')
  const activity = current.some(period => period.kind === 'actividad')
  async function checkIn() {
    if (checkingIn) return
    checkInRequest.current ??= crypto.randomUUID()
    setCheckingIn(true)
    setFeedback('')
    try {
      const result = await api('users/check-in', { gymId, clientId: client._id, requestId: checkInRequest.current })
      setRecentCheckIn(result.checkedInAt)
      checkInRequest.current = null
      setFeedback(t("Ingreso registrado."))
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setCheckingIn(false)
    }
  }
  return <li className="card client-row">
    <MemberHeading client={client} gymId={gymId} href={clientUrl(gymId, client._id)}>
      {lastCheckIn && <p className="muted">{t("Último ingreso:") + ' '} <time dateTime={lastCheckIn}>{activityDate(locale).format(new Date(lastCheckIn))}</time></p>}
    </MemberHeading>
    <div className="client-check-in">
      <button type="button" className="secondary" disabled={checkingIn} onClick={checkIn}
        aria-label={t("Registrar ingreso de ") + client.name}>
        {checkingIn ? <LoadingStatus inline>{t("Registrando…")}</LoadingStatus> : t("Registrar ingreso")}
      </button>
      {feedback && <p role="status">{t(feedback)}</p>}
    </div>
    <div className="client-badges">
      {membership && <span className="badge" data-state="Vigente">{t("Membresía vigente")}</span>}
      {activity && <span className="badge" data-state="Vigente">{t("Actividad vigente")}</span>}
      {!membership && !activity && <span className="badge">{t("Sin pagos vigentes")}</span>}
    </div>
  </li>
}

const clientViews = [
  ['datos', 'Datos del cliente'],
  ['plan', 'Editar rutina'],
  ['pago', 'Registrar pago'],
  ['historial', 'Historial de pagos']
]

function currentClientView() {
  const view = window.location.pathname.split('/').filter(Boolean).at(4)
  return clientViews.some(([key]) => key === view) ? view : 'datos'
}

function ClientSheet({ client, gym, today, retentionUserId, coverages, settingsUrl, onPayment, canUnlink }) {
  const { t } = useLanguage()
  const [view, setView] = useState(currentClientView)
  useEffect(() => {
    const restore = () => setView(currentClientView())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  const base = clientUrl(gym._id, client._id)

  return <div className="client-sheet">
    <nav className="client-menu" aria-label={t("Acciones del cliente")}>
      {clientViews.map(([key, label]) => {
        const href = key === 'datos' ? base : base + '/' + key
        return <a key={key} className="nav-link" aria-current={view === key ? 'page' : undefined} href={href}
          onClick={event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            if (view === key) return
            window.history.pushState(null, '', href)
            setView(key)
          }}>{t(label)}</a>
      })}
    </nav>
    <div className="client-sheet-content">
      {view === 'datos' && <>
        {retentionUserId && <RetentionAlert key={[retentionUserId, gym._id, client._id, today].join(':')}
          userId={retentionUserId} gymId={gym._id} client={client} date={today} api={api} />}
        <ClientDetails client={client} />
        {canUnlink && <UnlinkClient client={client} gym={gym} />}
      </>}
      {view === 'plan' && <Workout key={client._id} gymId={gym._id} client={client} staff api={api} />}
      {view === 'pago' && <PaymentPage client={client} gym={gym} today={today} coverages={coverages} settingsUrl={settingsUrl} onSave={onPayment} />}
      {view === 'historial' && <section data-help="payment-history">
        <h2>{t("Historial de pagos")}</h2>
        <PaymentRecords payments={client.payments} staff />
      </section>}
    </div>
  </div>
}

function UnlinkClient({ client, gym }) {
  return <div className="unlink-client">
    <UnlinkPerson person={client} onUnlink={async () => {
      await api('users/unlink', { gymId: gym._id, clientId: client._id })
      window.location.assign(gymUrl(gym._id))
    }} />
  </div>
}

function UnlinkPerson({ person, collaborator = false, onUnlink }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const titleId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const action = t(collaborator ? "Quitar colaborador" : "Desvincular del centro de entrenamiento")

  async function confirm(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onUnlink()
      dialog.current?.close()
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <button className="secondary" aria-label={collaborator ? action + ': ' + person.name : undefined}
      onClick={() => { setError(''); dialog.current.showModal() }}>{action}</button>
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={event => { if (busy) event.preventDefault() }}>
      <h2 id={titleId}>{t(collaborator ? "Quitar acceso a" : "Desvincular a")} {person.name}</h2>
      <p>{t(collaborator
        ? "Se cerrarán sus sesiones y perderá el acceso de colaborador a este centro. Si también es socio, podrá volver a ingresar como socio."
        : "Dejará de tener acceso a este centro de entrenamiento. Su cuenta y su historial se conservan.")}</p>
      {error && <p className="error" role="alert">{t(error)}</p>}
      <ValidatedForm onSubmit={confirm}>
        <div className="actions">
          <button type="button" className="secondary" disabled={busy} onClick={() => dialog.current.close()}>{t("Cancelar")}</button>
          <button disabled={busy}>{t(collaborator ? "Quitar colaborador" : "Desvincular")}</button>
        </div>
      </ValidatedForm>
    </dialog>
  </>
}

function ClientDetails({ client }) {
  const { t } = useLanguage()
  return <article>
    <div className="client-head">
      <div className="client-identity">
        <h2>{client.name}</h2>
        <p className="muted">{client.email}</p>
        {client.identityDocument && <p className="muted">{t("Documento de identidad")} · {client.identityDocument}</p>}
      </div>
      <span className="badge" data-state={client.status}>{t(client.status)}</span>
    </div>
    {client.periods.length > 0 && <ul className="coverage-list">
      {client.periods.map(period => <li key={period._id}>
        <div><strong>{period.name}</strong>
          <span className="badge" data-state={period.status}>{t(period.status)}</span>
        </div>
        <span className="muted">{t("Fin del período") + ' '} {formatDate(period.expiry)}
          {period.upcoming && t(" · Próximo inicio ") + formatDate(period.upcoming)}
        </span>
      </li>)}
    </ul>}
  </article>
}

function PaymentRecords({ payments, staff = false }) {
  const { t, locale } = useLanguage()
  return payments.length ? <ul>
    {payments.map(payment => <li key={payment._id}>
      {payment.coverage_name} · {formatDate(payment.start)} {' ' + t("al") + ' '} {formatDate(payment.end)}
      {' · '}{formatAmount(payment, locale, t)}
      {staff && t(' · Registrado el ') + formatDate(payment.registered) + t(' por ') + payment.author}
    </li>)}
  </ul> : <p>{t("Todavía no hay pagos registrados.")}</p>
}

function CustomerHome({ gyms, staffGyms, email }) {
  const { t } = useLanguage()
  const administratorGym = staffGyms.find(gym => gym.role === 'administrador')
  const collaboratorGyms = staffGyms.filter(gym => gym.role === 'operador')
  const [beforeEmail, afterEmail] = t("Pedile a tu centro de entrenamiento que te vincule con el correo {email} para ingresar.").split('{email}')
  return <section>
    <div className="heading">
      <PageTitle>{t("Mis centros de entrenamiento")}</PageTitle>
      {administratorGym && <a className="nav-link" href={gymUrl(administratorGym._id)}>{t("Ir al panel de gestión")}</a>}
    </div>
    {gyms.length ? <ul className="customer-gyms">
      {gyms.map(gym => <li key={gym._id}>
        <a className="card customer-gym" href={customerGymUrl(gym._id)}>
          <div className="customer-gym-top">
            <div className="gym-identity"><GymLogo gym={gym} /><h2>{gym.name}</h2></div>
            <span className="badge" data-state={gym.status}>{t(gym.status)}</span>
          </div>
          {gym.expiry && <p className="muted">{gym.status === 'Vencido' ? t("Venció el ") : t("Vigente hasta el ")}{formatDate(gym.expiry)}</p>}
          {gym.upcoming && <p className="muted">{t("Próximo inicio") + ' '} {formatDate(gym.upcoming)}</p>}
          <span className="customer-gym-link">{t("Ver pagos y plan") + ' '} <span aria-hidden="true">→</span></span>
        </a>
      </li>)}
    </ul> : <section className="card customer-empty">
      <div>
        <h2>{t("Todavía no tenés centros de entrenamiento vinculados")}</h2>
        <p>{email
          ? <>{beforeEmail}<strong>{email}</strong>{afterEmail}</>
          : t("Pedile a tu centro de entrenamiento que te vincule con el correo que usaste para ingresar.")}</p>
      </div>
      {!staffGyms.length && <img src="/home/socio-preparando-entrenamiento.webp" width="900" height="600" alt="" />}
    </section>}
    {collaboratorGyms.length > 0 && <section className="collaborator-centers">
      <h2>{t("Mis centros como colaborador")}</h2>
      <ul className="customer-gyms">
        {collaboratorGyms.map(gym => <li key={gym._id}>
          <a className="card customer-gym" href={gymUrl(gym._id)}>
            <div className="gym-identity"><GymLogo gym={gym} /><strong>{gym.name}</strong></div>
            <span className="customer-gym-link">{t("Ingresar como colaborador")} <span aria-hidden="true">→</span></span>
          </a>
        </li>)}
      </ul>
    </section>}
  </section>
}

function CustomerGym({ gym, client, today, workoutActivity, onWorkout, showGymList }) {
  const { t } = useLanguage()
  return <section>
    {showGymList && <a className="nav-link customer-back" href={myCentersUrl}>{t("← Mis centros de entrenamiento")}</a>}
    <div className="heading">
      <div><PageTitle gym={gym}>{gym.name}</PageTitle><p className="muted">{t("Tus pagos y tu plan de entrenamiento")}</p></div>
      <div className="actions">
        <button className="secondary" onClick={() => onWorkout({ client })}>{t("Ver mi plan")}</button>
        <a className="plan-upgrade-link" href={customerGymUrl(gym._id) + '/rutina'}>{t("Iniciar rutina del día")}</a>
        <a className="plan-contact-link" href={classAgendaUrl(gym._id)}>{t("Reservar lugar")}</a>
      </div>
    </div>
    <WorkoutActivity key={gym._id} today={today} activity={workoutActivity} />
    <div className="customer-payment-grid">
      {[['membresia', t("Membresías"), t("Todavía no hay pagos de membresía.")],
        ['actividad', t("Actividades"), t("Todavía no hay actividades pagadas.")]].map(([kind, title, empty]) => {
        const periods = client.periods.filter(period => period.kind === kind)
        return <section className="card customer-payments" key={kind}>
          <h2>{title}</h2>
          {periods.length ? <ul className="coverage-list">
            {periods.map(period => <li key={period._id}>
              <div><strong>{period.name}</strong><span className="badge" data-state={period.status}>{t(period.status)}</span></div>
              <span className="muted">{t("Fin del período") + ' '} {formatDate(period.expiry)}
                {period.upcoming && t(" · Próximo inicio ") + formatDate(period.upcoming)}
              </span>
            </li>)}
          </ul> : <p className="muted">{empty}</p>}
        </section>
      })}
    </div>
  </section>
}

function classAgendaPeriodKey(date, period) {
  if (period === 'month') return date.slice(0, 7)
  if (period !== 'week') return 'all'

  const monday = new Date(date + 'T00:00:00Z')
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
  return monday.toISOString().slice(0, 10)
}

export function ClassAgenda({ gym, activityId, request = api, embedded = false, onReserved, reservationGuide }) {
  const { t, locale } = useLanguage()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [reservationError, setReservationError] = useState('')
  const [reserving, setReserving] = useState(false)
  const popup = useRef(null)
  const showToast = useToast()
  const base = classAgendaUrl(gym._id)
  const endpoint = 'gyms/' + gym._id + '/class-agenda' + (activityId ? '/' + encodeURIComponent(activityId) : '')
  useEffect(() => {
    let active = true
    request(endpoint).then(result => { if (active) setData(result) })
      .catch(failure => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [endpoint, request])
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })

  const labelDate = date => dateFormat.format(new Date(date + 'T00:00:00Z'))
  const groups = Object.entries(Object.groupBy(data?.classes ?? [], item =>
    classAgendaPeriodKey(item.date, data.activity.classPeriod)))

  function openReservation(item) {
    setSelected(item)
    setReservationError('')
    popup.current.showModal()
  }

  function availabilityLabel(count) {
    if (count === 0) return t("Sin lugares disponibles")
    return count + ' ' + t(count === 1 ? "lugar disponible" : "lugares disponibles")
  }

  async function confirmReservation() {
    if (!selected || reserving) return
    setReserving(true)
    setReservationError('')
    const { date, start, end } = selected
    try {
      const { availableSpots } = await request(endpoint + '/reservations', { date, start, end })
      setData(current => ({
        ...current,
        classes: current.classes.map(item => item.date !== date ? item : {
          ...item,
          ...(item.start === start && item.end === end
            ? { reservation: 'reserved', availableSpots: availableSpots ?? item.availableSpots } : { reservation: 'other' })
        })
      }))
      popup.current.close()
      if (!embedded) showToast("Reserva confirmada.")
      onReserved?.(selected)
    } catch (failure) {
      setReservationError(failure.message)
    } finally {
      setReserving(false)
    }
  }

  return <section>
    {!embedded && <a className="nav-link customer-back" href={activityId ? base : customerGymUrl(gym._id)}>
      ← {t(activityId ? "Actividades con agenda" : "Volver al centro de entrenamiento")}
    </a>}
    <div className="heading">
      <PageTitle gym={gym} eyebrow={gym.name}>
        {activityId ? (data?.activity?.name ?? t("Clases")) : t("Reservar lugar")}
      </PageTitle>
    </div>
    {error && <p role="alert">{t(error)}</p>}
    {!data && !error && <LoadingSkeleton label={t("Cargando agenda…")} layout="calendar" />}
    {data && (activityId ? <>
      {data.activity.description && <p>{data.activity.description}</p>}
      {data.activity.classCount != null && <p className="muted">
        {t("Límite de reservas")} · {data.activity.classCount} {t(data.activity.classCount === 1 ? "clase" : "clases")} · {t(classPeriods[data.activity.classPeriod])}
      </p>}
      <p className="muted">{formatDate(data.from)} {t("al")} {formatDate(data.to)}</p>
      {groups.length ? <div className="class-agenda-periods">
        {groups.map(([period, classes]) => <ul className="customer-gyms class-agenda-list" key={period}>
          {classes.map((item, index) => <li key={item.date + ':' + index}>
            <button type="button" className="card class-agenda-slot" disabled={Boolean(item.reservation) || item.availableSpots === 0}
              onClick={() => openReservation(item)}>
              <strong><time dateTime={item.date}>{labelDate(item.date)}</time></strong>
              <span>{item.start}–{item.end}{item.endsNextDay && ' (' + t("día siguiente") + ')'}</span>
              <span className="muted">{item.availableSpots == null
                ? t("Cupo máximo") + " · " + item.capacity : availabilityLabel(item.availableSpots)}</span>
              {item.reservation
                ? <span className="class-agenda-status">{t(item.reservation === 'reserved' ? "Ya tenés tu lugar en esta clase" : "Ya reservaste para esta fecha")}</span>
                : item.availableSpots !== 0 && <span className="class-agenda-reserve">{t("Reservar un lugar")}</span>}
            </button>
          </li>)}
        </ul>)}
      </div> : <p role="status">{t("No hay clases programadas para este período.")}</p>}
    </> : data.activities.length ? <ul className="customer-gyms class-agenda-list">
      {data.activities.map(activity => <li key={activity._id}>
        <a className="card customer-gym" href={base + '/' + activity._id}>
          <h2>{activity.name}</h2>
          {activity.description && <p className="muted">{activity.description}</p>}
          <span className="customer-gym-link">{t("Ver clases")} <span aria-hidden="true">→</span></span>
        </a>
      </li>)}
    </ul> : <p role="status">{t("Este centro de entrenamiento todavía no tiene actividades con agenda.")}</p>)}
    {activityId && <dialog ref={popup} aria-labelledby="class-reservation-title"
      onCancel={event => { if (reserving) event.preventDefault() }}>
      {reservationGuide}
      <div className={reservationGuide ? 'card' : undefined}>
        <h2 id="class-reservation-title">{t("¿Querés reservar un lugar?")}</h2>
        {selected && <p>{data?.activity.name} · {labelDate(selected.date)} · {selected.start}–{selected.end}
          {selected.endsNextDay && ' (' + t("día siguiente") + ')'}</p>}
        {selected?.availableSpots != null && <p className="muted">{availabilityLabel(selected.availableSpots)}</p>}
        {reservationError && <p role="alert" className="error">{t(reservationError)}</p>}
        <div className="actions">
          <button type="button" className="secondary" disabled={reserving} onClick={() => popup.current.close()}>{t("Cancelar")}</button>
          <button type="button" disabled={reserving} onClick={confirmReservation}>{reserving ? <LoadingStatus inline>{t("Cargando…")}</LoadingStatus> : t("Confirmar reserva")}</button>
        </div>
      </div>
    </dialog>}
  </section>
}

const activityDate = locale => new Intl.DateTimeFormat(locale, {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Argentina/Buenos_Aires'
})
const eventNames = { inicio: 'Rutina iniciada', fin: 'Rutina completada', pago: 'Pago registrado', ingreso: 'Ingreso registrado', alta: 'Socio vinculado' }

function ActivityEntries({ endpoint, gym, kind = '' }) {
  const { t, locale } = useLanguage()
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    setEvents(null)
    setError('')
    api(endpoint).then(result => { if (active) setEvents(result.events) })
      .catch(error => { if (active) setError(error.message) })
    return () => { active = false }
  }, [endpoint])

  const visibleEvents = kind ? events?.filter(event => event.kind === kind) : events
  return <div className="card activity-card">
      {error && <p className="error" role="alert">{t(error)}</p>}
      {!events && !error && <LoadingSkeleton label={t("Cargando actividad…")} />}
      {visibleEvents && (visibleEvents.length ? <ul className="activity-list">
        {visibleEvents.map(event => <li key={event.kind + ':' + event._id}>
          <div>
            <strong>{t(eventNames[event.kind])}</strong>
            <p className="muted">{gym ? (event.client_name ?? t("Socio sin vínculo vigente")) : event.gym_name}</p>
            {event.kind === 'pago' && <p>{event.coverage_name && event.coverage_name + ' · '}{formatAmount(event, locale, t)}</p>}
          </div>
          <time className="muted" dateTime={event.occurred_at}>{event.occurred_at.length === 10
            ? formatDate(event.occurred_at) : activityDate(locale).format(new Date(event.occurred_at))}</time>
        </li>)}
      </ul> : <p role="status">{kind || gym ? t("No hay registros de este tipo.") : t("Todavía no hay rutinas ni pagos registrados.")}</p>)}
    </div>
}

function ActivityLog() {
  const { t } = useLanguage()
  const [kind, setKind] = useState('')
  return <section>
    <a className="nav-link customer-back" href="/perfil">← {t("Mi perfil")}</a>
    <div className="heading">
      <PageTitle>{t("Actividad")}</PageTitle>
      <label className="activity-filter">{t("Tipo de actividad")}
        <select value={kind} onChange={event => setKind(event.target.value)}>
          <option value="">{t("Todas")}</option>
          <option value="pago">{t("Pagos")}</option>
          <option value="inicio">{t("Rutinas iniciadas")}</option>
          <option value="fin">{t("Rutinas completadas")}</option>
        </select>
      </label>
    </div>
    <ActivityEntries endpoint="activity" kind={kind} />
  </section>
}

const gymLogKinds = { started: 'inicio', completed: 'fin', 'check-ins': 'ingreso', payments: 'pago', linked: 'alta' }

function GymActivity({ gym }) {
  const { t } = useLanguage()
  return <section>
    <a className="nav-link customer-back" href={gymUrl(gym._id) + '/configuracion'}>← {t("Configuración")}</a>
    <div className="heading"><PageTitle gym={gym} eyebrow={gym.name}>{t("Actividad")}</PageTitle></div>
    <GymStatistics gymId={gym._id} api={api} renderActivityLog={({ from, to, kind }) => {
      const params = new URLSearchParams({ from, to, kind: gymLogKinds[kind] })
      const endpoint = 'gyms/' + gym._id + '/activity?' + params
      return <section aria-label={t("Registro del centro de entrenamiento")}>
        <h2>{t("Registro del centro de entrenamiento")}</h2>
        <ActivityEntries key={endpoint} endpoint={endpoint} gym={gym} />
      </section>
    }} />
  </section>
}

function priceInput(coverage, currency) {
  if (coverage?.price_minor == null || coverage.price_currency !== currency) return ''
  const digits = fractionalDigits(currencyFormat(currency))
  const units = String(coverage.price_minor).padStart(digits + 1, '0')
  return digits ? units.slice(0, -digits) + '.' + units.slice(-digits) : units
}
function suggestedEnd(start, months) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(start) || !months) return ''
  const date = new Date(start + 'T00:00:00Z')
  if (Number.isNaN(+date)) return ''
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months)
  if (date.getUTCFullYear() > 9999) return ''
  const lastDay = new Date(date)
  lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0)
  if (day > lastDay.getUTCDate()) return lastDay.toISOString().slice(0, 10)
  date.setUTCDate(day - 1)
  return date.toISOString().slice(0, 10)
}
function moneyFields(currency, t) {
  const digits = fractionalDigits(currencyFormat(currency))
  return {
    inputMode: digits ? 'decimal' : 'numeric',
    maxLength: 12 + (digits ? digits + 1 : 0),
    pattern: '[0-9]{1,12}' + (digits ? '([,.][0-9]{1,' + digits + '})?' : ''),
    title: digits ? t('Importe sin separador de miles y con hasta ') + digits + t(' decimales') : t('Importe entero sin separador de miles')
  }
}

export function PaymentPage({ client, gym, today, coverages, settingsUrl, onSave }) {
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = coverages.filter(item => item.active)
  const defaultCoverage = active.length === 1 ? active[0] : null
  const [coverageId, setCoverageId] = useState(defaultCoverage?._id ?? '')
  const [startOverride, setStart] = useState(null)
  const [endOverride, setEnd] = useState(null)
  const [amount, setAmount] = useState(() => priceInput(defaultCoverage, gym.currency))
  const coverage = active.find(item => item._id === coverageId)
  const currentPayments = client.payments.filter(payment =>
    payment.start <= today && today <= payment.end && (!coverageId || payment.coverage_id === coverageId)
  )
  const renewal = coverageId && currentPayments[0]
  const nextDay = renewal ? new Date(renewal.end + 'T00:00:00Z') : null
  if (nextDay) nextDay.setUTCDate(nextDay.getUTCDate() + 1)
  const start = startOverride ?? (nextDay ? nextDay.toISOString().slice(0, 10) : today)
  const end = endOverride ?? suggestedEnd(start, coverage?.months)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = formValues(event)
    setBusy(true)
    setError('')
    try {
      await onSave(fields)
      setCoverageId(defaultCoverage?._id ?? '')
      setStart(null)
      setEnd(null)
      setAmount(priceInput(defaultCoverage, gym.currency))
    } catch (error) {
      if (!showFieldError(form, error, t)) setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <section className="client-action-page">
    <h2>{t("Registrar pago")}</h2>
    {error && <p className="error" role="alert">{t(error)}</p>}
    {!active.length ? <>
      <p>{t("Para registrar un pago, el centro de entrenamiento necesita al menos una opción de pago activa.")}</p>
      {settingsUrl ? <a className="nav-link" href={settingsUrl}>{t("Ir a opciones de pago")}</a>
        : <p>{t("Pedile a un administrador que active una opción de pago.")}</p>}
    </> : <ValidatedForm className="payment-registration-form" onSubmit={submit}>
      <label>{t("Opción de pago")}<select name="coverageId" value={coverageId} onChange={event => {
        const value = event.target.value
        const selected = active.find(item => item._id === value)
        setCoverageId(value)
        setStart(null)
        setEnd(null)
        setAmount(priceInput(selected, gym.currency))
      }} required>
        <option value="">{t("Elegí una opción de pago")}</option>
        {active.map(item => <option key={item._id} value={item._id}>{item.name} · {paymentKind(item, t)}</option>)}
      </select></label>
      {currentPayments.length > 0 && <div className="payment-renewal-notice" role="status">
        {currentPayments.map(payment => <p key={payment._id}>
          <strong>{payment.coverage_name}</strong> {' ' + t("vigente hasta el") + ' '} {formatDate(payment.end)} {' ' + t("inclusive.")}
        </p>)}
      </div>}
      {coverage?.description && <p className="muted">{coverage.description}</p>}
      <label>{t("Fecha de inicio")}<input name="start" type="date" value={start} onChange={event => {
        setStart(event.target.value)
        setEnd(null)
      }} required /></label>
      <label>{t("Fecha de fin")}<input name="end" type="date" min={start || undefined} value={end} onChange={event => setEnd(event.target.value)} required /></label>
      <label>{t("Importe pagado (")}{gym.currency})<input name="amount" {...moneyFields(gym.currency, t)} value={amount}
        onChange={event => setAmount(event.target.value)} required /></label>
      <div className="actions">
        <button disabled={busy}>{busy ? <LoadingStatus inline>{t("Cargando…")}</LoadingStatus> : t("Guardar pago")}</button>
      </div>
    </ValidatedForm>}
  </section>
}

const signupKinds = { [centerSignupSection]: 'gimnasio', 'crear-cuenta-socio': 'cliente' }

function GoogleButton({ gymSignup = false, memberSetup = false, onClick }) {
  const { t } = useLanguage()
  return <a className="google-login" href={'/api/auth/google' + (memberSetup ? '?setup=member' : gymSignup ? '?signup=gym' : '')} onClick={onClick}>
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.61l6.85-6.85C35.9 2.38 30.48 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.91 46.98 24.55Z" />
      <path fill="#FBBC05" d="M10.53 28.59C10.05 27.14 9.78 25.6 9.78 24s.27-3.14.75-4.59l-7.98-6.19A23.87 23.87 0 0 0 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.5 42.62 14.62 48 24 48Z" />
    </svg>
    {t(memberSetup ? "Con Google" : "Continuar con Google")}
  </a>
}

function MemberAccessSetup({ googleEnabled, googleNotice, onDismissGoogleNotice, onComplete }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const [usingPassword, setUsingPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const popup = dialog.current
    if (!popup.open) popup.showModal()
    return () => { if (popup.open) popup.close() }
  }, [])

  async function savePassword(event) {
    const form = event.currentTarget
    setError('')
    setBusy(true)
    try {
      await api('member-welcome/password', formValues(event))
      await onComplete()
    } catch (err) {
      if (!showFieldError(form, err, t)) setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return <dialog ref={dialog} className="member-access-dialog" aria-labelledby="member-access-title"
    onCancel={event => event.preventDefault()}
    onClickCapture={event => {
      if (googleNotice && event.target.closest('button, .google-login')) onDismissGoogleNotice()
    }}>
    <h2 id="member-access-title">{t("Bienvenido a Gimancio")}</h2>
    <p>{t("Ya tenés una cuenta. Y desde tu panel podés reservar tu lugar en actividades, seguir la rutina de tu centro de entrenamiento y consultar tu membresía, entre otras cosas.")}</p>
    <hr />
    <p>{t("Ahora es momento de elegir cómo querés ingresar a tu cuenta.")}</p>
    {error && <p className="error" role="alert">{t(error)}</p>}
    {!error && googleNotice && <p className="member-access-alert" role="alert">{t(googleNotice)}</p>}
    {usingPassword ? <ValidatedForm onSubmit={savePassword}>
      <label>{t("Contraseña")}<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} {...newPasswordRules} required aria-describedby="member-password-rules" />
            <small id="member-password-rules">{t(newPasswordHint)}</small>
          </label>
      <label>{t("Repetí la contraseña")}<input name="repeatPassword" type="password" autoComplete="new-password" maxLength={128} required /></label>
      <div className="actions">
        <button type="button" className="secondary" disabled={busy} onClick={() => { setUsingPassword(false); setError('') }}>{t("Volver")}</button>
        <button disabled={busy}>{t("Guardar contraseña")}</button>
      </div>
    </ValidatedForm> : <div className="actions member-access-options">
      <button type="button" onClick={() => setUsingPassword(true)}>{t("Con contraseña")}</button>
      {googleEnabled && <>
        <span>{t("O")}</span>
        <GoogleButton memberSetup />
      </>}
    </div>}
  </dialog>
}

function SignupPage({ kind, googleEnabled, completeGoogleSignup }) {
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [activationToken, setActivationToken] = useState('')

  useEffect(() => {
    if (kind !== 'cliente') return
    const token = new URLSearchParams(window.location.hash.slice(1)).get('activar')
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      setActivationToken(token)
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
    }
  }, [kind])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (busy) return
    const fields = formValues(event)
    setBusy(true)
    setError('')
    try {
      const { gymId } = completeGoogleSignup
        ? await api('gyms', fields)
        : await api('signup', { ...fields, kind, ...(activationToken && { activationToken }) })
      window.location.replace(gymId ? gymUrl(gymId) : '/panel')
    } catch (error) {
      if (!showFieldError(form, error, t)) setError(error.message)
      setBusy(false)
    }
  }

  const form = <section className="card login">
    <a className={kind === 'gimnasio' ? "signup-link customer-back" : "nav-link customer-back"} href="/login">{t(kind === 'gimnasio' ? "Ya tengo una cuenta" : "Ingresar")}</a>
    <PageTitle>{kind === 'gimnasio' ? t("Crear cuenta de tu centro de entrenamiento") : t(activationToken ? "Activá tu cuenta" : "Crear una cuenta de socio")}</PageTitle>
    {error && <p className="error" role="alert">{t(error)}</p>}
    {completeGoogleSignup ? <ValidatedForm onSubmit={submit}>
      <label>{t("Nombre del centro de entrenamiento")}<input name="name" maxLength={120} required /></label>
      <button disabled={busy}>{busy ? <LoadingStatus inline>{t("Cargando…")}</LoadingStatus> : t("Crear centro de entrenamiento")}</button>
    </ValidatedForm> : <>
      {googleEnabled && !activationToken && <>
        <GoogleButton gymSignup={kind === 'gimnasio'} onClick={() => sessionStorage.removeItem('googleLoginReturn')} />
        <p className="signup-divider">{t("o también")}</p>
      </>}
      <ValidatedForm onSubmit={submit}>
        <label>{t(kind === 'gimnasio' ? "Tu nombre completo" : "Nombre completo")}<input name="name" autoComplete="name" maxLength={120} required /></label>
        {kind === 'gimnasio' && <label>{t("Nombre del centro de entrenamiento")}<input name="gymName" maxLength={120} required /></label>}
        <label>{t("Correo electrónico")}<input name="email" type="email" autoComplete="email" maxLength={254} required
          /></label>
        <label>{t("Contraseña")}<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} {...newPasswordRules} aria-describedby="new-password-rules" required /><small id="new-password-rules">{t(newPasswordHint)}</small></label>
        <button disabled={busy}>{busy ? <LoadingStatus inline>{t("Cargando…")}</LoadingStatus> : t(activationToken ? "Activar cuenta" : "Crear cuenta")}</button>
      </ValidatedForm>
    </>}
  </section>

  const layout = kind === 'gimnasio' ? 'gym-signup-layout' : 'client-signup-layout'
  return <div className={'login-layout ' + layout}>{form}</div>
}

const classTimes = Array.from({ length: 96 }, (_, index) => {
  const hour = String(Math.floor(index / 4)).padStart(2, '0')
  const minute = String((index % 4) * 15).padStart(2, '0')
  return hour + ':' + minute
})

function ClassTimeSelect({ name, label, value, onChange }) {
  const { t } = useLanguage()
  const options = value && !classTimes.includes(value) ? [...classTimes, value].sort() : classTimes
  return <label>{label}
    <select name={name} value={value} onChange={onChange} required>
      <option value="">{t("Elegí un horario")}</option>
      {options.map(time => <option key={time} value={time}>{time}</option>)}
    </select>
  </label>
}

function ClassScheduleRow({ item, index, onRemove }) {
  const { t } = useLanguage()
  const [start, setStart] = useState(item?.start ?? '')
  const [end, setEnd] = useState(item?.end ?? '')
  const [endsNextDay, setEndsNextDay] = useState(Boolean(item?.endsNextDay))
  const hasSelectedStart = useRef(Boolean(item?.start))
  const name = `class-${index}`

  function changeStart(event) {
    const nextStart = event.target.value
    setStart(nextStart)
    if (!nextStart || hasSelectedStart.current) return
    hasSelectedStart.current = true
    if (end) return

    const [hours, minutes] = nextStart.split(':')
    const endHour = (Number(hours) + 1) % 24
    setEnd(String(endHour).padStart(2, '0') + ':' + minutes)
    setEndsNextDay(endHour === 0)
    clearFieldError(event.currentTarget.form.elements.namedItem(name + '-end'))
  }

  return <fieldset>
    <legend>{t("Clase")} {index + 1}</legend>
    <div className="class-days" data-error-group>
      {classDays.map((day, dayIndex) => <label key={day} className="checkbox-field">
        <input type="checkbox" name={name + '-day'} value={dayIndex + 1}
          defaultChecked={item?.days.includes(dayIndex + 1)} /> {t(day)}
      </label>)}
    </div>
    <div className="class-times">
      <ClassTimeSelect name={name + '-start'} label={t("Horario de inicio")} value={start} onChange={changeStart} />
      <ClassTimeSelect name={name + '-end'} label={t("Horario de fin")} value={end}
        onChange={event => setEnd(event.target.value)} />
    </div>
    <label className="checkbox-field">
      <input type="checkbox" name={name + '-endsNextDay'} checked={endsNextDay}
        onChange={event => setEndsNextDay(event.target.checked)} /> {t("Termina al día siguiente")}
    </label>
    <label>{t("Cantidad máxima de socios")}
      <input type="number" name={name + '-capacity'} min="1" step="1" defaultValue={item?.capacity} required />
    </label>
    {onRemove && <button type="button" className="secondary" onClick={onRemove}>{t("Quitar clase")}</button>}
  </fieldset>
}

function ClassScheduleFields({ classIds, schedule, onAdd, onRemove }) {
  const { t } = useLanguage()
  return <div className="class-schedule">
    {classIds.map((id, index) => <ClassScheduleRow key={id} item={schedule[id]} index={index}
      onRemove={classIds.length > 1 ? () => onRemove(id) : undefined} />)}
    <button type="button" className="secondary" onClick={onAdd}>{t("Agregar clase")}</button>
  </div>
}

function Editor({ edit, currency, gym: titleGym, onClose, onSave, standalone = false }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const coverage = edit.role === 'coverage'
  const [coverageKind, setCoverageKind] = useState('actividad')
  const schedule = edit.coverage?.schedule ?? []
  const existingAgenda = Boolean(edit.coverage?.withSchedule || schedule.length)
  const canAddAgenda = standalone && coverage && edit.coverage?.kind === 'actividad' && !existingAgenda
  const [addAgenda, setAddAgenda] = useState(false)
  const creatingAgenda = !edit.coverage && coverageKind === 'actividad' && addAgenda
  const showClassAllowance = coverage && (existingAgenda || creatingAgenda || (canAddAgenda && addAgenda))
  const scheduleOnly = edit.role === 'coverage-schedule'
  const scheduled = scheduleOnly || (standalone && coverage && (existingAgenda || (canAddAgenda && addAgenda)))
  const [classIds, setClassIds] = useState(() => schedule.length ? schedule.map((_, index) => index) : [0])
  const nextClassId = useRef(classIds.length)
  useEffect(() => { if (!standalone) dialog.current.showModal() }, [standalone])

  if (edit.role === 'capacity') {
    return <dialog ref={dialog} aria-labelledby="editor-title" onClose={onClose}>
      <h2 id="editor-title">{t("Conseguir más espacio")}</h2>
      <p>{t("El centro de entrenamiento alcanzó el límite de socios de su plan.")}</p>
      {!edit.plansUrl && <p>{t("Pedile a un administrador del centro de entrenamiento que mejore el plan.")}</p>}
      <div className="actions">
        <button type="button" className="secondary" onClick={onClose}>{t("Cerrar")}</button>
        {edit.plansUrl && <a className="plan-upgrade-link" href={edit.plansUrl}>{t("Mejorar plan")}</a>}
      </div>
    </dialog>
  }

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const fields = Object.fromEntries(data)
    if (scheduled) {
      fields.schedule = classIds.map((_, index) => ({
        days: data.getAll(`class-${index}-day`).map(Number),
        start: data.get(`class-${index}-start`),
        end: data.get(`class-${index}-end`),
        endsNextDay: data.has(`class-${index}-endsNextDay`),
        capacity: Number(data.get(`class-${index}-capacity`))
      }))
      for (const key of Object.keys(fields)) {
        if (key.startsWith('class-')) delete fields[key]
      }
    }
    setBusy(true)
    setError('')
    try {
      await onSave(edit, fields)
    } catch (error) {
      if (!showFieldError(form, error, t)) setError(error.message)
      setBusy(false)
    }
  }

  const Container = standalone ? 'section' : 'dialog'
  return <Container ref={dialog} className={standalone ? 'coverage-editor' : undefined}
    aria-labelledby="editor-title" onCancel={standalone ? undefined : event => {
    event.preventDefault()
    if (!busy) onClose()
  }}>
    {standalone ? <PageTitle id="editor-title" gym={titleGym}>{t(edit.title)}</PageTitle> : <h2 id="editor-title">{t(edit.title)}</h2>}
    {error && <p className="error" role="alert">{t(error)}</p>}
    <ValidatedForm onSubmit={submit}>
      {coverage ? <>
        {!edit.coverage && <label>{t("Tipo de pago")}<select name="kind" value={coverageKind} onChange={event => setCoverageKind(event.target.value)}>
          {Object.entries(kinds).map(([kind, label]) => <option key={kind} value={kind}>{t(label)}</option>)}
        </select></label>}
        <label>{t("Nombre")}<input name="name" defaultValue={edit.coverage?.name} maxLength={120} required /></label>
        <label>{t("Descripción")}<textarea name="description" defaultValue={edit.coverage?.description} maxLength={500} rows={3} /></label>
        <label>{t("Cantidad de meses")}<input name="months" type="number" min="1" max="120" step="1"
          defaultValue={edit.coverage?.months ?? 1} required /></label>
        <label>{t("Precio (")}{currency})<input name="price" {...moneyFields(currency, t)} defaultValue={priceInput(edit.coverage, currency)} required /></label>
        {edit.coverage && <p className="muted">{paymentKind(edit.coverage, t)}</p>}
        {!edit.coverage && coverageKind === 'actividad' && <label className="checkbox-field">
          <input type="checkbox" name="requiresMembership" /> {' ' + t("Requiere membresía")}
        </label>}
        {!edit.coverage && coverageKind === 'actividad' && <label className="checkbox-field">
          <input type="checkbox" name="withSchedule" checked={addAgenda} onChange={event => setAddAgenda(event.target.checked)} /> {t("Con agenda")}
        </label>}
        {canAddAgenda && <label className="checkbox-field">
          <input type="checkbox" checked={addAgenda} onChange={event => setAddAgenda(event.target.checked)} /> {t("Con agenda")}
        </label>}
        {showClassAllowance && <>
          <label>{t("Cantidad de clases")}
            <input name="classCount" type="number" min="1" step="1" defaultValue={edit.coverage?.classCount} required />
          </label>
          <label>{t("Período de clases")}
            <select name="classPeriod" defaultValue={edit.coverage?.classPeriod ?? ''} required>
              <option value="">{t("Elegí un período")}</option>
              {Object.entries(classPeriods).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
            </select>
          </label>
        </>}
      </> : scheduleOnly ? null
      : <>
        <label>{t("Correo electrónico")}<input name="email" type="email" autoComplete="off" maxLength={254} required /></label>
      </>}
      {scheduled && <>
        {!scheduleOnly && <h2>{t("Clases")}</h2>}
        <ClassScheduleFields classIds={classIds} schedule={schedule}
          onAdd={() => setClassIds([...classIds, nextClassId.current++])}
          onRemove={id => setClassIds(classIds.filter(classId => classId !== id))} />
      </>}
      <div className="actions">
        <button type="button" className="secondary" onClick={onClose} disabled={busy}>{t("Cancelar")}</button>
        <button disabled={busy}>{busy ? <LoadingStatus inline>{t("Cargando…")}</LoadingStatus> : t(edit.role === 'operador' ? "Enviar invitación" : "Guardar")}</button>
      </div>
    </ValidatedForm>
  </Container>
}

function GymSettings({ gym, dashboard, coverages, operators, currencies, busy, onSaveDetails, onCreateCoverage, onToggleCoverage, onCreateOperator, onRemoveOperator }) {
  const { t, locale } = useLanguage()
  const [preparingLogo, setPreparingLogo] = useState(false)
  const [logoError, setLogoError] = useState('')
  const currencyNames = new Intl.DisplayNames([locale], { type: 'currency' })
  const activeCoverages = coverages.filter(item => item.active)
  const archivedCoverages = coverages.filter(item => !item.active)
  async function saveDetails(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (busy || preparingLogo) return
    const { logoFile, latitude, longitude, ...fields } = formValues(event)
    fields.latitude = latitude === '' ? null : Number(latitude)
    fields.longitude = longitude === '' ? null : Number(longitude)
    setLogoError('')
    setPreparingLogo(true)
    try {
      if (logoFile?.size) {
        const canvas = await preparePhoto(logoFile)
        fields.logo = canvas.toDataURL('image/jpeg', .82).split(',')[1]
      }
      await onSaveDetails(fields)
    } catch (error) {
      if (!showFieldError(form, error, t, error.field ?? 'logoFile')) setLogoError(error.message)
    } finally {
      setPreparingLogo(false)
    }
  }
  function renderCoverages(items) {
    return <ul className="coverage-list">
      {items.map(item => <li key={item._id}>
        <div className="coverage-settings-details">
          <strong>{item.name}</strong><span className="muted">{paymentKind(item, t)}</span>
          {item.description && <p>{item.description}</p>}
          {item.classCount != null && <span>{item.classCount} {t(item.classCount === 1 ? "clase" : "clases")} · {t(classPeriods[item.classPeriod])}</span>}
          {item.schedule?.length > 0 && <ul className="class-schedule-summary">
            {item.schedule.map(({ days, start, end, capacity, endsNextDay }, index) => <li key={index}>
              {days.map(day => t(classDays[day - 1])).join(', ')} · {start}–{end}{endsNextDay && ' (' + t("día siguiente") + ')'} · {t("Cupo máximo")}: {capacity}
            </li>)}
          </ul>}
          {item.months && <span>{item.months} {item.months === 1 ? t('mes') : t('meses')}</span>}
          {item.price_minor != null && <span>{formatAmount({ amount_minor: item.price_minor, currency: item.price_currency }, locale, t)}</span>}
        </div>
        <div className="actions">
          <a className="nav-link" href={coverageUrl(gym._id, item._id)}
            aria-label={t("Editar ") + item.name}>{t("Editar")}</a>
          <button className="secondary" disabled={busy} onClick={() => onToggleCoverage(item)}
            aria-label={(item.active ? t("Desactivar ") : t("Activar ")) + item.name}>
            {item.active ? t("Desactivar") : t("Activar")}
          </button>
        </div>
      </li>)}
    </ul>
  }
  return <section>
    <a className="nav-link customer-back" href={gymUrl(gym._id)}>{t("← Volver al panel")}</a>
    <div className="heading">
      <PageTitle gym={gym} eyebrow={gym.name}>{t("Configuración del centro de entrenamiento")}</PageTitle>
      <a className="nav-link" href={gymUrl(gym._id) + '/configuracion/actividad'}>{t("Actividad")}</a>
    </div>
    <div className="settings-grid">
      <section className="card settings-card member-capacity" aria-label={t("Capacidad del plan")}>
        <div>
          <h2>{t("Cantidad de socios")}</h2>
          <p className="settings-member-count">{dashboard.memberCount}/{dashboard.memberLimit}</p>
        </div>
        {dashboard.subscriptionOffer && <a className="plan-upgrade-link" href={gymUrl(gym._id) + '/planes'}>{t("Mejorar plan")}</a>}
      </section>
      <section className="card settings-card gym-details-settings">
        <h2>{t("Datos del centro de entrenamiento")}</h2>
        <ValidatedForm key={JSON.stringify([gym._id, gym.name, gym.currency, gym.logoVersion, gym.address, gym.latitude, gym.longitude])} onSubmit={saveDetails}>
          <div className="gym-details-fields">
            <label>{t("Nombre del centro de entrenamiento")}<input name="name" defaultValue={gym.name} maxLength={120} required /></label>
            <label>{t("Moneda")}<select name="currency" defaultValue={gym.currency} required>
              {currencies.map(code => <option key={code} value={code}>{code} · {currencyNames.of(code)}</option>)}
            </select></label>
          </div>
          <GymLocation gym={gym} busy={busy || preparingLogo} />
          <GymLogo gym={gym} />
          <label>{t("Logo del centro de entrenamiento")}<input name="logoFile" type="file" accept="image/jpeg,image/png,image/webp" />
            <small className="muted">{t("JPEG, PNG o WebP de hasta 10 MB.")}</small>
          </label>
          {logoError && <p role="alert">{t(logoError)}</p>}
          <button disabled={busy || preparingLogo}>{t("Guardar datos")}</button>
        </ValidatedForm>
      </section>
    </div>
    <section className="card settings-card payment-settings" id="opciones-de-pago">
      <div className="settings-card-header">
        <h2>{t("Opciones de pago")}</h2>
        <button onClick={onCreateCoverage} disabled={busy}>{t("Nueva opción de pago")}</button>
      </div>
      {activeCoverages.length ? renderCoverages(activeCoverages) : <p className="muted">{t("No hay opciones de pago activas.")}</p>}
      {archivedCoverages.length > 0 && <details className="archived-coverages">
        <summary>{t("Archivados (")}{archivedCoverages.length})</summary>
        {renderCoverages(archivedCoverages)}
      </details>}
    </section>
    <section className="card settings-card operator-settings">
      <div className="settings-card-header">
        <h2>{t("Colaboradores")}</h2>
        <button onClick={onCreateOperator}>{t("Nuevo colaborador")}</button>
      </div>
      {operators.length ? <ul className="coverage-list">
        {operators.map(operator => <li key={operator._id} className="operator-row">
          <div><strong>{operator.name}</strong><span className="muted">{operator.email}</span></div>
          {operator.membershipId && <UnlinkPerson person={operator} collaborator onUnlink={() => onRemoveOperator(operator.membershipId)} />}
        </li>)}
      </ul> : <p className="muted">{t("Todavía no hay colaboradores en este centro de entrenamiento.")}</p>}
    </section>
    <section className="card settings-card member-import-settings">
      <div className="settings-card-header">
        <div>
          <h2>{t("Importar socios")}</h2>
          <p className="muted">{t("Vinculá varios socios y cargá sus vencimientos desde un archivo.")}</p>
        </div>
        <button type="button" onClick={() => window.location.assign(memberImportPath(gym._id))}>{t("Ir a importar socios")}</button>
      </div>
    </section>
  </section>
}

function readRoute() {
  const [root, rawGymId, subsection, rawClientId, rawCoverageId, coverageView] = window.location.pathname.split('/').filter(Boolean)
  const id = value => /^[a-f0-9]{24}$/i.test(value ?? '') ? value.toLowerCase() : null
  const gymId = root === centersSection || root === myCentersSection ? id(rawGymId) : null
  const clientId = root === centersSection && subsection === 'clientes' ? id(rawClientId) : null
  const coveragePage = root === centersSection && subsection === 'configuracion' && rawClientId === 'opciones-de-pago'
  const memberImportPage = root === centersSection && subsection === 'configuracion' && rawClientId === 'importar-socios'
  const section = memberImportPage ? 'configuracion/importar-socios'
    : coveragePage ? (coverageView === 'clases' ? 'configuracion/clases' : 'configuracion/editar-pago')
    : root === centersSection && subsection === 'configuracion' && rawClientId === 'actividad' ? 'configuracion/actividad'
    : root === centersSection && subsection === 'planes' && rawClientId === 'contacto'
    ? 'planes/contacto'
    : root === centersSection && subsection === 'plantillas' && rawClientId === 'nueva'
      ? 'plantillas/nueva'
    : root === myCentersSection && subsection === 'reservar' ? 'reservar'
    : root === myCentersSection && subsection === 'rutina' ? 'rutina'
      : root === centersSection ? subsection ?? '' : root ?? ''
  return { section, gymId, clientId, coverageId: coveragePage ? id(rawCoverageId) : null,
    activityId: section === 'reservar' ? rawClientId : undefined }
}

function SubscriptionOffer({ gymId, offer, memberCount, managementRestricted, onUpdated, onCheckoutReturn }) {
  const { t, locale } = useLanguage()
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState('')
  const [quote, setQuote] = useState(null)
  const leftForCheckout = useRef(false)
  useEffect(() => {
    async function restoreCheckout(event) {
      if (!event.persisted || !leftForCheckout.current) return
      leftForCheckout.current = false
      setQuote(null)
      try {
        await onCheckoutReturn()
      } catch (error) {
        setError(error.message)
      } finally {
        setBusy(null)
      }
    }
    window.addEventListener('pageshow', restoreCheckout)
    return () => window.removeEventListener('pageshow', restoreCheckout)
  }, [onCheckoutReturn])
  const price = currencyFormat(offer.currency, locale)
  const number = new Intl.NumberFormat(locale)
  async function checkout(memberLimit, dueToday) {
    setBusy(memberLimit ?? 'pending')
    setError('')
    try {
      const { checkoutUrl, updated } = await api('subscriptions/checkout', { gymId, memberLimit, dueToday })
      if (checkoutUrl) {
        leftForCheckout.current = true
        window.location.assign(checkoutUrl)
        return
      }
      if (updated) await onUpdated()
    } catch (error) {
      leftForCheckout.current = false
      setError(error.message)
    }
    setBusy(null)
  }
  return <div className="subscription-offer">
    {offer.currentLimit !== null && <p className="muted">{t("Tu plan vigente admite") + ' '} {number.format(offer.currentLimit)} {' ' + t("socios.")}
      {offer.renewalCancelled
        ? t(" La renovación está cancelada. Podés contratar una nueva suscripción con el precio mensual indicado.")
        : t(" Los aumentos de plan tienen un pago proporcional por lo que queda del ciclo.")}</p>}
    {!offer.checkoutEnabled && <p role="status">{t("Falta configurar el checkout de Mercado Pago.")}</p>}
    {offer.pendingLimit && <p role="status">{t("Tenés un checkout pendiente para") + ' '} {number.format(offer.pendingLimit)} {' ' + t("socios.")}</p>}
    {offer.upgradePendingLimit && <p role="status">{t("El pago proporcional para") + ' '} {number.format(offer.upgradePendingLimit)} {' ' + t("socios está pendiente.")}</p>}
    <ul className="subscription-plans">
    {offer.plans.map(plan => {
      const current = !offer.renewalCancelled && offer.currentLimit === plan.memberLimit && offer.currentAmount === plan.amount
      const insufficient = memberCount > plan.memberLimit
      const upgrade = !offer.renewalCancelled && offer.currentLimit !== null && !offer.pendingLimit && plan.amount > offer.currentAmount
      const downgrade = !managementRestricted && offer.currentLimit !== null && plan.memberLimit < offer.currentLimit &&
        (offer.renewalCancelled || (!offer.pendingLimit && plan.amount < offer.currentAmount))
      const action = offer.currentLimit === null || offer.renewalCancelled ? t("Contratar") : t("Cambiar a este plan")
      return <li key={plan.memberLimit}>
        <h3>{number.format(plan.memberLimit)} {' ' + t("socios")}</h3>
        <p><strong>{price.format(plan.amount)}</strong> {' ' + t("/ mes")}</p>
        <button className="secondary" aria-label={(current ? t("Plan vigente") : action) + ' · ' + number.format(plan.memberLimit) + t(" socios")}
          onClick={() => {
            if (upgrade) { setError(''); setQuote(plan) }
            else checkout(plan.memberLimit)
          }}
          disabled={busy !== null || !offer.checkoutEnabled || current || (insufficient && !downgrade) ||
            Boolean(offer.upgradePendingLimit && offer.upgradePendingLimit !== plan.memberLimit) ||
            Boolean(offer.changingTo && offer.changingTo !== plan.memberLimit)}>
          {busy === plan.memberLimit ? <LoadingStatus inline>{t("Procesando…")}</LoadingStatus> : current ? t("Plan vigente") :
            offer.pendingLimit === plan.memberLimit || offer.upgradePendingLimit === plan.memberLimit ? t("Continuar pago") : action}
        </button>
        {insufficient && <p className="muted">{downgrade
          ? t("Si elegís este plan, solo vas a poder desvincular socios hasta quedar dentro del cupo.")
          : t("Ya tenés ") + number.format(memberCount) + t(" socios vinculados.")}</p>}
      </li>})}
      <li>
        <h3>{t("Para más")}</h3>
        <p>{t("Más de 1.000 socios o plan ilimitado")}</p>
        <a className="plan-contact-link" href={gymUrl(gymId) + '/planes/contacto'}>{t("Contactanos")}</a>
      </li>
    </ul>
    {offer.pendingLimit && !offer.plans.some(plan => plan.memberLimit === offer.pendingLimit) &&
      <button className="secondary" onClick={() => checkout()} disabled={busy !== null || !offer.checkoutEnabled}>
        {busy === 'pending' ? <LoadingStatus inline>{t("Preparando checkout…")}</LoadingStatus> : t("Continuar pago pendiente")}
      </button>}
    {error && !quote && <p role="alert">{t(error)}</p>}
    {quote && <UpgradeConfirmation plan={quote} price={price} busy={busy !== null} error={error}
      onClose={() => setQuote(null)} onPay={() => checkout(quote.memberLimit, quote.dueToday)} />}
  </div>
}

function UpgradeConfirmation({ plan, price, busy, error, onClose, onPay }) {
  const { t, locale } = useLanguage()
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])
  return <dialog ref={dialog} aria-labelledby="upgrade-confirmation-title" onCancel={event => {
    event.preventDefault()
    if (!busy) onClose()
  }}>
    <h2 id="upgrade-confirmation-title">{t("Confirmar cambio a") + ' '} {new Intl.NumberFormat(locale).format(plan.memberLimit)} {' ' + t("socios")}</h2>
    {plan.dueToday === null ? <p>{t("No pudimos calcular el proporcional del ciclo actual.")}</p> : <>
      <p><strong>{t("Pagás hoy") + ' '} {price.format(plan.dueToday)}</strong> {' ' + t("en Mercado Pago. Es un pago único por la diferencia de precio hasta el fin de tu ciclo actual.")}</p>
      <p>{t("Cuando se apruebe el pago, se habilitan los nuevos cupos y tu suscripción actual se actualiza a") + ' '} <strong>{price.format(plan.amount)} {' ' + t("por mes")}</strong> {' ' + t("desde la próxima renovación.")}</p>
    </>}
    {error && <p role="alert">{t(error)}</p>}
    <div className="actions">
      <button className="secondary" disabled={busy} onClick={onClose}>{t("Volver")}</button>
      <button disabled={busy || plan.dueToday === null} onClick={onPay}>{busy ? <LoadingStatus inline>{t("Preparando pago…")}</LoadingStatus> : t("Ir a Mercado Pago")}</button>
    </div>
  </dialog>
}

function SubscriptionContact({ gymId }) {
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = formValues(event)
    setBusy(true)
    setError('')
    try {
      await api('subscriptions/contact', { ...data, gymId, quantity: Number(data.quantity) })
      setSent(true)
    } catch (error) {
      if (!showFieldError(form, error, t)) setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return <section className="subscription-contact" aria-label={t("Formulario de contacto")}>
    {sent ? <p role="status">{t("Recibimos tu consulta.")}</p> : <ValidatedForm onSubmit={submit}>
      <label>{t("Nombre")}<input name="firstName" autoComplete="given-name" maxLength={80} required /></label>
      <label>{t("Apellido")}<input name="lastName" autoComplete="family-name" maxLength={80} required /></label>
      <label>{t("Empresa")}<input name="company" autoComplete="organization" maxLength={120} required /></label>
      <label>{t("Teléfono")}<input name="phone" type="tel" autoComplete="tel" maxLength={40} required /></label>
      <label>{t("Correo electrónico")}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label>{t("Cantidad de socios")}<input name="quantity" type="number" min="1" step="1" required /></label>
      <label className="subscription-message">{t("¿Querés contarnos algo más?")}
        <textarea name="message" rows={4} maxLength={600} />
      </label>
      {error && <p role="alert">{t(error)}</p>}
      <button disabled={busy}>{busy ? <LoadingStatus inline>{t("Enviando…")}</LoadingStatus> : t("Enviar consulta")}</button>
    </ValidatedForm>}
  </section>
}

export default function App({ section: initialSection = '', homeUrl }) {
  const { t, changeLanguage } = useLanguage()
  const showToast = useToast()
  const [selection, setSelection] = useState({ section: initialSection, gymId: null, clientId: null })
  const { section, gymId: initialGymId, clientId: requestedClientId, coverageId: requestedCoverageId, activityId } = selection
  const coverageSchedulePage = section === 'configuracion/clases'
  const coverageEditorPage = coverageSchedulePage || section === 'configuracion/editar-pago'
  const gymActivityPage = section === 'configuracion/actividad'
  const memberImportPage = section === 'configuracion/importar-socios'
  const settingsPage = section === 'configuracion' || coverageEditorPage || gymActivityPage || memberImportPage
  const profilePage = section === 'perfil'
  const retentionPage = section === 'analizar-socios'
  const statisticsPage = section === 'estadisticas'
  const newTemplatePage = section === 'plantillas/nueva'
  const templatesPage = section === 'plantillas' || newTemplatePage
  const planContactPage = section === 'planes/contacto'
  const plansPage = section === 'planes' || planContactPage
  const customerPage = section === myCentersSection
  const guidedWorkoutPage = section === 'rutina'
  const classAgendaPage = section === 'reservar'
  const staffAgendaPage = section === 'agenda'
  const activityPage = section === 'actividad'
  const clientActionPage = ['clientes', 'editar-plan', 'registrar-pago', 'historial-pagos'].includes(section)
  const [dashboard, setDashboard] = useState(null)
  const [pendingTermsVersion, setPendingTermsVersion] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [googleEnabled, setGoogleEnabled] = useState(false)
  const [completeGoogleSignup, setCompleteGoogleSignup] = useState(false)
  const [memberGoogleNotice, setMemberGoogleNotice] = useState('')
  const [welcomeLinkFailed, setWelcomeLinkFailed] = useState(false)
  const welcomeSessionRequest = useRef(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [edit, setEdit] = useState(null)
  const [workout, setWorkout] = useState(null)
  async function refresh(gymId = initialGymId) {
    try {
      const params = new URLSearchParams(window.location.search)
      const returningFromCheckout = params.has('preapproval_id') || params.get('upgrade') === '1' || /^1(?:\?|$)/.test(params.get('checkout') ?? '')
      const route = readRoute()
      const query = new URLSearchParams()
      if (returningFromCheckout) query.set('checkout', '1')
      if (gymId && gymId === route.gymId) {
        if (window.location.pathname.startsWith(myCentersUrl + '/')) query.set('view', 'member')
        if (route.section === 'configuracion' || route.section.startsWith('configuracion/')) query.set('settings', '1')
        if (route.clientId) query.set('clientId', route.clientId)
        if (route.coverageId) query.set('coverageId', route.coverageId)
      }
      const result = await api(gymId ? 'dashboard/' + gymId + (query.size ? '?' + query : '') : 'dashboard?view=centers')
      changeLanguage(result.user.language)
      setPendingTermsVersion(null)
      if (readRoute().section === 'crear-cuenta-centro de entrenamiento' && params.get('google') === 'complete') {
        const ownedGym = result.gyms.find(item => item.role === 'administrador')
        if (ownedGym) window.location.replace(gymUrl(ownedGym._id))
        else setCompleteGoogleSignup(true)
        return
      }
      if (window.location.pathname === '/login' || signupKinds[readRoute().section]) {
        const next = loginReturnPath(params.get('next'), result.gyms)
        window.location.replace(next ?? (gymId ? gymUrl(gymId) : '/panel'))
        return
      }
      if (!result.user.memberSetup && !gymId && window.location.pathname === '/panel') {
        const next = loginReturnPath(sessionStorage.getItem('googleLoginReturn'), result.gyms)
        sessionStorage.removeItem('googleLoginReturn')
        if (next) {
          window.location.replace(next)
          return
        }
      }
      if (!result.user.memberSetup && !gymId && window.location.pathname === '/panel' && result.gyms.length === 1 && result.customerGyms.length === 1) {
        window.location.replace(customerGymUrl(result.customerGyms[0]._id))
        return
      }
      setDashboard(result)
      const registrationNotice = sessionStorage.getItem('gimancio-registration-notice')
      if (registrationNotice) {
        sessionStorage.removeItem('gimancio-registration-notice')
        showToast(registrationNotice)
      }
    } catch (error) {
      if (error.status === 428 && error.termsVersion) {
        changeLanguage(error.language)
        setDashboard(null)
        setPendingTermsVersion(error.termsVersion)
        setNotice('')
        return
      }
      if (error.status !== 401) throw error
      setPendingTermsVersion(null)
      setDashboard(null)
      if (window.location.pathname === '/login' && new URLSearchParams(window.location.search).get('registro') === '1') {
        window.location.replace(centerSignupUrl)
      }
    }
  }

  useEffect(() => {
    setNotice(readGoogleNotice())

    const route = readRoute()
    setSelection(route)
    if (route.section === 'login' || Object.hasOwn(signupKinds, route.section)) {
      fetch('/api/health', { cache: 'no-store', credentials: 'omit' }).catch(() => {})
    }
    api('auth/google/status').then(result => setGoogleEnabled(result.enabled)).catch(() => {})
    const params = new URLSearchParams(window.location.search)
    const googleStatus = params.get('google')
    if (route.section === 'panel' && googleStatus?.startsWith('member-') && Object.hasOwn(googleMessages, googleStatus)) {
      setMemberGoogleNotice(googleMessages[googleStatus])
      params.delete('google')
      window.history.replaceState(window.history.state, '', window.location.pathname + (params.size ? '?' + params : '') + window.location.hash)
    }
    const welcome = route.section === 'panel' && new URLSearchParams(window.location.hash.slice(1)).get('bienvenida')
    if (welcome) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
      welcomeSessionRequest.current ??= api('member-welcome/session', { token: welcome }).catch(error => {
        setWelcomeLinkFailed(true)
        throw error
      })
    }
    Promise.resolve(welcomeSessionRequest.current)
      .then(() => refresh(route.gymId))
      .catch(error => setNotice(error.message))
      .finally(() => setLoading(false))
  }, [])

  async function signIn(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = formValues(event)
    setBusy(true)
    setNotice('')
    try {
      await api('login', fields)
      await refresh()
    } catch (error) {
      if (!showFieldError(form, error, t)) setNotice(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function confirmTerms(event) {
    event.preventDefault()
    if (busy || formValues(event).accepted !== 'on') return
    setBusy(true)
    setNotice('')
    try {
      await api('terms/accept', { accepted: true, version: pendingTermsVersion })
      await refresh()
    } catch (error) {
      if (error.status === 401) await refresh().catch(error => setNotice(error.message))
      else setNotice(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    try {
      await api('logout', {})
    } catch (error) {
      if (error.status !== 401) {
        setNotice(error.message)
        return
      }
    } finally {
      setBusy(false)
    }
    await clearRetention()
    window.location.replace('/login')
  }

  function openSchedule(coverage) {
    if (typeof coverage._id !== 'string' || !/^[a-f0-9]{24}$/i.test(coverage._id)) {
      setEdit(null)
      setNotice(t("La opción de pago se guardó. Abrí Editar desde Configuración para agregar las clases."))
      return
    }
    window.location.assign(coverageUrl(dashboard.gym._id, coverage._id) + '/clases')
  }

  async function save(edit, fields) {
    const gymId = dashboard.gym?._id
    let newSchedule
    try {
      if (edit.role === 'coverage') {
        const withSchedule = fields.withSchedule === 'on'
        const { coverageId } = await api('coverages', {
          ...fields, gymId, coverageId: edit.coverage?._id, currency: dashboard.gym.currency,
          months: Number(fields.months), ...(fields.classCount !== undefined && { classCount: Number(fields.classCount) }),
          requiresMembership: fields.requiresMembership === 'on', withSchedule
        })
        if (!edit.coverage && withSchedule) newSchedule = { _id: coverageId }
      } else if (edit.role === 'coverage-schedule') {
        await api('coverages/schedule', { gymId, coverageId: edit.coverage._id, schedule: fields.schedule })
      } else if (edit.client) await api('payments', {
        ...fields, gymId, currency: dashboard.gym.currency, coverageId: fields.coverageId, clientId: edit.client._id
      })
      else await api('users', { ...fields, gymId, role: edit.role, ...(edit.role === 'operador' && { invite: true }) })
    } catch (error) {
      if (edit.role === 'cliente' && error.status === 409 && error.message === 'El gimnasio alcanzó el límite de socios de su plan.') {
        showCapacityDialog()
        return
      }
      if (error.status !== 401) throw error
      setEdit(null)
      setDashboard(null)
      setNotice(t("La sesión venció. Volvé a ingresar."))
      return
    }
    if (coverageEditorPage) {
      const message = coverageSchedulePage ? "Clases guardadas." : "Opción de pago actualizada."
      sessionStorage.setItem(coverageToastKey(gymId), message)
      window.location.assign(paymentSettingsPath(gymId))
      return
    }
    if (!newSchedule) setEdit(null)
    if (edit.role !== 'coverage' && edit.role !== 'coverage-schedule') {
      setNotice('')
      showToast(edit.client ? "Pago registrado." : edit.role === 'operador' ? "Invitación de colaborador en cola para enviar." : "Cuenta vinculada al centro de entrenamiento.")
      await refresh(gymId).catch(error => setNotice(error.message))
      return
    }
    const confirmation = edit.role === 'coverage-schedule' ? t("Clases guardadas.")
      : edit.coverage ? t("Opción de pago actualizada.") : t("Opción de pago creada.")
    setNotice(confirmation)
    await refresh(gymId).catch(error => setNotice(confirmation + ' ' + error.message))
    if (newSchedule) openSchedule(newSchedule)
  }

  const [profilePhotoVersion, setProfilePhotoVersion] = useState(0)
  const user = dashboard?.user
  const staff = user?.role === 'operador' || user?.role === 'administrador'
  const gym = dashboard?.gym
  useEffect(() => {
    if (section !== 'configuracion' || !gym || user?.role !== 'administrador') return
    const key = coverageToastKey(gym._id)
    const message = sessionStorage.getItem(key)
    if (!message) return
    sessionStorage.removeItem(key)
    showToast(message)
  }, [section, gym, user?.role, showToast])
  const restricted = Boolean(dashboard?.managementRestricted && !memberImportPage && !activityPage && !customerPage && !plansPage && !guidedWorkoutPage && !classAgendaPage)
  function showCapacityDialog() {
    setEdit({ role: 'capacity', plansUrl: dashboard.subscriptionOffer ? gymUrl(gym._id) + '/planes' : null })
  }
  function openClientEditor() {
    if (dashboard.memberCount >= dashboard.memberLimit) showCapacityDialog()
    else setEdit({ title: t("Vincular socio"), role: 'cliente' })
  }
  const coverages = dashboard?.coverages ?? []
  const selectedCoverage = coverages.find(item => item._id === requestedCoverageId)
  const canEditSelectedCoverage = selectedCoverage && (!coverageSchedulePage ||
    selectedCoverage.withSchedule || selectedCoverage.schedule?.length > 0)
  const paymentSettingsUrl = user?.role === 'administrador' && gym
    ? gymUrl(gym._id) + '/configuracion#opciones-de-pago'
    : null
  const [updatingSettings, setUpdatingSettings] = useState(false)

  async function updateSettings(path, fields, confirmation) {
    setUpdatingSettings(true)
    setNotice('')
    try {
      await api(path, { ...fields, gymId: gym._id })
      await refresh(gym._id)
      setNotice(confirmation)
    } catch (error) {
      if (error.status === 401) {
        setDashboard(null)
        setNotice(t("La sesión venció. Volvé a ingresar."))
      } else if (error.field && path === 'gyms/settings') throw error
      else setNotice(error.message)
    } finally {
      setUpdatingSettings(false)
    }
  }
  const staffGyms = dashboard?.gyms.filter(item => item.role !== 'cliente') ?? []
  const customerDetail = !staffAgendaPage && !classAgendaPage && !guidedWorkoutPage && !activityPage && !clientActionPage && !settingsPage && !plansPage && !statisticsPage && !retentionPage && !templatesPage && user?.role === 'cliente' && String(gym?._id) === initialGymId
  const customerHome = !staffAgendaPage && !classAgendaPage && !guidedWorkoutPage && !activityPage && !clientActionPage && !settingsPage && !plansPage && !statisticsPage && !retentionPage && !templatesPage && user && !customerDetail && (customerPage || !staff)
  async function changeGym(event) {
    try {
      const gymId = event.target.value
      await refresh(gymId)
      window.history.replaceState(null, '', gymUrl(gymId))
      setSelection({ section: '', gymId, clientId: null })
      setQuery('')
      setStatus('')
      setNotice('')
    } catch (error) {
      setNotice(error.message)
    }
  }
  const selectedClient = staff && gym && requestedClientId && (!clientActionPage || gym._id === initialGymId)
    ? dashboard.clients.find(client => String(client._id) === requestedClientId)
    : null
  const helpPage = profilePage ? 'perfil' : restricted ? 'management' : customerDetail ? 'customer-detail'
    : customerHome ? myCentersSection : clientActionPage ? 'clientes' : section === 'panel' ? 'management' : section || 'management'
  const publicEntryPage = !user && (section === 'login' || Object.hasOwn(signupKinds, section))
  const accountPage = publicEntryPage && publicAccountPages[section]
  const accountUrl = accountPage && homeUrl && new URL('/' + section, homeUrl).href
  const card = section === 'login' ? 'login' : section === centerSignupSection ? 'centro' : 'socio'
  const welcomePage = section === '' || section === 'panel' || (customerPage && customerDetail)
  async function saveWelcomePreference() {
    try {
      await api('profile/hide-welcome', {})
      setDashboard(current => current?.user._id === user._id
        ? { ...current, user: { ...current.user, hideWelcome: true } }
        : current)
    } catch {
      showToast(t("No pudimos guardar la preferencia de bienvenida."))
    }
  }
  const { isSearching, clients } = selectMemberList(staff ? dashboard?.clients : [], query, {
    status, restricted: dashboard?.managementRestricted
  })

  if (pendingTermsVersion) return <main>
    <Head>
      <title>{t("Términos y condiciones") + " | Gimancio"}</title>
      <meta name="robots" content="noindex, follow" />
    </Head>
    <section className="card login">
      <PageTitle>{t("Términos y condiciones")}</PageTitle>
      <p><a href="/terminos-condiciones" target="_blank" rel="noopener noreferrer nofollow">
        {t("Leer los términos y condiciones")}
      </a></p>
      {notice && <p className="error" role="alert">{t(notice)}</p>}
      <ValidatedForm onSubmit={confirmTerms}>
        <label className="checkbox-field">
          <input type="checkbox" name="accepted" required disabled={busy} />
          {t("Acepto los términos y condiciones de Gimancio.")}
        </label>
        <button disabled={busy}>{t("Continuar")}</button>
      </ValidatedForm>
      <p><button type="button" disabled={busy} onClick={signOut}>{t("Cerrar sesión")}</button></p>
    </section>
  </main>

  return <>
    {user?.memberSetup && <MemberAccessSetup googleEnabled={googleEnabled}
      googleNotice={memberGoogleNotice} onDismissGoogleNotice={() => setMemberGoogleNotice('')}
      onComplete={() => refresh()} />}
    <Head>
      <title>{accountPage ? t(accountPage.title) + ' | Gimancio' : t("Gestión del centro de entrenamiento")}</title>
      {accountPage
        ? <meta name="description" content={t(accountPage.description)} />
        : <meta name="robots" content="noindex, follow" />}
      {accountUrl && <link rel="canonical" href={accountUrl} />}
      {accountUrl && <meta property="og:type" content="website" />}
      {accountUrl && <meta property="og:url" content={accountUrl} />}
      {accountUrl && <meta property="og:title" content={t(accountPage.title) + ' | Gimancio'} />}
      {accountUrl && <meta property="og:description" content={t(accountPage.description)} />}
      {accountUrl && <meta property="og:image" content={new URL('/compartir/' + card + '.jpg', homeUrl).href} />}
      {accountUrl && <meta property="og:image:alt" content={t(accountPage.title) + ' | Gimancio'} />}
      {accountUrl && <meta property="og:image:width" content="1200" />}
      {accountUrl && <meta property="og:image:height" content="630" />}
      {accountUrl && <meta name="twitter:card" content="summary_large_image" />}
    </Head>
    {publicEntryPage ? <HomeHeader page={section} /> : !guidedWorkoutPage && <header><div className="bar">
      <a className="brand" href={user ? '/panel' : '/'}>
        <BrandMark slogan={t('Gestión sin fricción')} />
      </a>
      <div className="header-actions">
        {user && <>
        {gym && user.role === 'administrador' && !dashboard.managementRestricted && <nav className="header-actions" aria-label={t("Administración del centro de entrenamiento")}>
          <a className="header-icon-link" href={gymUrl(gym._id) + '/configuracion'} aria-label={t("Configuración")}
            title={t("Configuración")} aria-current={settingsPage ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m10 2-.6 2.4a8 8 0 0 0-1.7 1L5.3 4.7l-2 3.5 1.8 1.7a8 8 0 0 0 0 2.2l-1.8 1.7 2 3.5 2.4-.7a8 8 0 0 0 1.7 1l.6 2.4h4l.6-2.4a8 8 0 0 0 1.7-1l2.4.7 2-3.5-1.8-1.7a8 8 0 0 0 0-2.2l1.8-1.7-2-3.5-2.4.7a8 8 0 0 0-1.7-1L14 2z" transform="translate(0 1)" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </a>
          <a className="header-icon-link" href={gymUrl(gym._id) + '/estadisticas'} aria-label={t("Estadísticas")}
            title={t("Estadísticas")} aria-current={statisticsPage ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 4v16h16M8 16v-5m5 5V7m5 9v-8" />
            </svg>
          </a>
        </nav>}
        <a className="header-icon-link" href="/perfil" aria-label={t("Mi perfil")} title={t("Mi perfil")}
          aria-current={profilePage ? 'page' : undefined}>
          <HeaderAvatar key={user._id + ':' + profilePhotoVersion} version={profilePhotoVersion} />
        </a>
        <button type="button" className="header-icon-link header-icon-button" onClick={signOut} disabled={busy}
          aria-label={t("Cerrar sesión")} title={t("Cerrar sesión")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 4H5v16h5m3-8h8m-4-4 4 4-4 4" />
          </svg>
        </button>
        </>}
        {user && section !== 'login' && !Object.hasOwn(signupKinds, section) && <PageHelp page={helpPage} includeHeader={helpPage === 'management' && (section === '' || section === 'panel')}
            welcomeUserId={!loading && welcomePage && !user?.hideWelcome && !user?.memberSetup ? user?._id : undefined}
            onHideWelcome={saveWelcomePreference} />}
      </div>
    </div></header>}
    <main className={guidedWorkoutPage ? 'workspace guided-session' : user ? 'workspace' : 'entry'}>
      {loading ? <LoadingSkeleton heading={accountPage && t(accountPage.title)} label={t("Cargando…")} layout={section === "login" || Object.hasOwn(signupKinds, section) ? "form" : "cards"} /> : <p role="status">{t(notice)}</p>}
      {!loading && welcomeLinkFailed && <a className="nav-link" href="/login">{t("Ingresar")}</a>}
      {!loading && !user && section === 'login' && <div className="login-layout">
        <section className="card login">
          <PageTitle>{t("Ingresá a tu cuenta")}</PageTitle>
          <ValidatedForm onSubmit={signIn}>
            <label>{t("Correo electrónico")}<input name="email" type="email" autoComplete="username" required /></label>
            <label>{t("Contraseña")}<input name="password" type="password" autoComplete="current-password" required /></label>
            <button disabled={busy}>{t("Ingresar")}</button>
          </ValidatedForm>
          <p><a className="nav-link" href="/recuperar-contrasena">{t("¿Olvidaste tu contraseña?")}</a></p>
          {googleEnabled && <>
            <p className="signup-divider">{t("o también")}</p>
            <GoogleButton onClick={() => {
              const next = loginReturnPath(new URLSearchParams(window.location.search).get('next'))
              if (next) sessionStorage.setItem('googleLoginReturn', next)
              else sessionStorage.removeItem('googleLoginReturn')
            }} />
          </>}
          <p className="signup-divider">{t("Si aún no tenés cuenta")}</p>
          <div className="signup-actions">
            <a className="signup-link" href={centerSignupUrl}>{t("Crear cuenta de centro de entrenamiento")}</a>
            <a className="signup-link" href="/crear-cuenta-socio">{t("Crear una cuenta de socio")}</a>
          </div>
        </section>
      </div>}
      {!loading && !user && signupKinds[section] && <SignupPage kind={signupKinds[section]} googleEnabled={googleEnabled}
        completeGoogleSignup={completeGoogleSignup} />}
      {profilePage ? (user && <Profile api={api} onPhotoSaved={setProfilePhotoVersion} showActivity={!staff || dashboard.customerGyms.length > 0} />) : restricted ? <section>
        {staffGyms.length > 1 && <label className="gym-picker">{t("Centro de entrenamiento")}
          <select value={gym._id} onChange={changeGym}>
            {staffGyms.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select>
        </label>}
        <div className="heading">
          <PageTitle gym={gym} eyebrow={gym.name}>{t("Reducí la cantidad de socios")}</PageTitle>
        </div>
        <section className="card member-capacity" aria-label={t("Capacidad del plan")}>
          <dl className="member-counts">
            <div><dt>{t("Cantidad de socios")}</dt><dd>{dashboard.memberCount}/{dashboard.memberLimit}</dd></div>
          </dl>
          <p>{user.role === 'administrador'
            ? t("Desvinculá socios o elegí un plan con más cupos para volver a gestionar el centro de entrenamiento.")
            : t("Un administrador debe desvincular socios hasta llegar al límite del plan.")}</p>
          {dashboard.subscriptionOffer && <a className="plan-upgrade-link" href={gymUrl(gym._id) + '/planes'}>{t("Mejorar plan")}</a>}
        </section>
        <MemberSearch label={t("Buscar socio")} query={query} onQueryChange={setQuery}
          isSearching={isSearching} hasMembers={dashboard.clients.length > 0} resultCount={clients.length}>
          <ul className="clients client-list restricted-client-list">
          {clients.map(client => <li className="card client-row" key={client._id}>
            <div className="member-heading"><MemberAvatar client={client} gymId={gym._id} />
              <div className="client-identity"><strong>{client.name}</strong><p className="muted">{client.email}</p></div>
            </div>
            {user.role === 'administrador' && <UnlinkClient client={client} gym={gym} />}
          </li>)}
          </ul>
        </MemberSearch>
      </section> : <>
      {activityPage && user && <ActivityLog />}
      {customerHome && <CustomerHome gyms={dashboard.customerGyms} staffGyms={staffGyms} email={user.email} />}
      {customerDetail && dashboard.clients.length > 0 && <CustomerGym gym={gym} client={dashboard.clients[0]}
        today={dashboard.today} workoutActivity={dashboard.workoutActivity} onWorkout={setWorkout}
        showGymList={dashboard.customerGyms.length > 1 || staffGyms.length > 0} />}
      {staffAgendaPage && user && (staff && gym && String(gym._id) === initialGymId
        ? <StaffClassAgenda key={gym._id} gym={gym} today={dashboard.today} api={api} />
        : <p role="alert">{t("No tenés acceso a las clases de este centro de entrenamiento.")}</p>)}
      {classAgendaPage && user && (gym && user.role === 'cliente' && String(gym._id) === initialGymId
        ? <ClassAgenda key={gym._id + ':' + (activityId ?? '')} gym={gym} activityId={activityId} />
        : <p role="alert">{t("No tenés acceso a las clases de este centro de entrenamiento.")}</p>)}
      {guidedWorkoutPage && user && <>
        <a className="nav-link customer-back guided-session-back" href={gym && user.role === 'cliente' ? customerGymUrl(gym._id) : myCentersUrl}>
          {t("← Mis centros de entrenamiento")}
        </a>
        {gym && user.role === 'cliente'
          ? <Workout key={gym._id} gymId={gym._id} gym={gym} guided api={api} />
          : <p role="alert">{t("No tenés acceso a la rutina de este centro de entrenamiento.")}</p>}
      </>}
      {settingsPage && user && (gym && user.role === 'administrador'
        ? gymActivityPage ? <GymActivity key={gym._id} gym={gym} />
        : memberImportPage ? <section className="member-import-page">
          <a className="nav-link customer-back" href={gymUrl(gym._id) + '/configuracion'}>← {t("Configuración")}</a>
          <PageTitle gym={gym} eyebrow={gym.name}>{t("Importar socios")}</PageTitle>
          <MemberImport key={gym._id} gymId={gym._id} panelUrl={gymUrl(gym._id)} plansUrl={gymUrl(gym._id) + '/planes'} api={api}
            linkedEmails={dashboard.clients.map(person => person.email)} />
        </section>
        : coverageEditorPage ? <section>
          <a className="nav-link customer-back" href={paymentSettingsPath(gym._id)}>← {t("Opciones de pago")}</a>
          {canEditSelectedCoverage ? <Editor key={section + ':' + selectedCoverage._id} gym={gym} standalone
            edit={{ role: coverageSchedulePage ? 'coverage-schedule' : 'coverage',
              title: coverageSchedulePage ? 'Editar clases' : 'Editar opción de pago', coverage: selectedCoverage }}
            currency={gym.currency} onClose={() => window.location.assign(paymentSettingsPath(gym._id))} onSave={save} />
            : <p role="alert">{t("Cobertura inexistente en este centro de entrenamiento.")}</p>}
        </section>
        : <GymSettings gym={gym} dashboard={dashboard} coverages={coverages} operators={dashboard.operators} currencies={dashboard.currencies} busy={updatingSettings}
            onCreateOperator={() => setEdit({ title: t("Nuevo colaborador"), role: 'operador' })}
            onRemoveOperator={async membershipId => {
              await api('users/unlink-collaborator', { gymId: gym._id, membershipId })
              showToast("Colaborador eliminado del centro de entrenamiento.")
              await refresh(gym._id).catch(error => setNotice(error.message))
            }}
            onSaveDetails={fields => updateSettings('gyms/settings', fields, t("Datos del centro de entrenamiento guardados."))}
            onCreateCoverage={() => setEdit({ title: t("Nueva opción de pago"), role: 'coverage' })}
            onToggleCoverage={item => updateSettings('coverages/availability',
              { coverageId: item._id, active: !item.active }, item.active ? t("Opción desactivada.") : t("Opción activada."))} />
        : <section>
          <a className="nav-link customer-back" href="/panel">{t("← Volver al panel")}</a>
          <div className="card">
            <PageTitle gym={gym}>{t("Configuración del centro de entrenamiento")}</PageTitle>
            <p>{t("Esta página está disponible para administradores del centro de entrenamiento.")}</p>
          </div>
        </section>)}
      {plansPage && user && <section>
        <a className="nav-link customer-back" href={gym ? gymUrl(gym._id) + (planContactPage ? '/planes' : '') : '/panel'}>
          {planContactPage && gym ? t("← Volver a planes") : t("← Volver al panel")}
        </a>
        <div className="heading">
          <PageTitle gym={gym} eyebrow={gym?.name}>{planContactPage ? t("Formulario de contacto") : t("Planes mensuales")}</PageTitle>
        </div>
        <div className="card">
          {gym && dashboard.subscriptionOffer
            ? (planContactPage
              ? <SubscriptionContact key={gym._id} gymId={gym._id} />
              : <SubscriptionOffer key={gym._id} gymId={gym._id} offer={dashboard.subscriptionOffer}
                  memberCount={dashboard.memberCount} managementRestricted={dashboard.managementRestricted}
                  onCheckoutReturn={() => refresh(gym._id)} onUpdated={async () => {
                    await refresh(gym._id)
                    setNotice(t("Plan actualizado."))
                  }} />)
            : <p>{t("Esta página está disponible para administradores del centro de entrenamiento.")}</p>}
        </div>
      </section>}
      {retentionPage && user && <section>
        <a className="nav-link customer-back" href={gym ? gymUrl(gym._id) : '/panel'}>{t("← Volver al panel")}</a>
        <div className="heading">
          <PageTitle gym={gym} eyebrow={gym?.name}>{t("Analizar socios")}</PageTitle>
        </div>
        {gym && user.role === 'administrador' && !dashboard.managementRestricted
          ? <Retention
          key={user._id + ':' + gym._id} userId={user._id} gymId={gym._id} clients={dashboard.clients}
          date={dashboard.today} api={api} clientUrl={clientUrl} formatAmount={formatAmount} />
          : <p>{t("Esta página está disponible para administradores del centro de entrenamiento.")}</p>}
      </section>}
      {statisticsPage && user && <section>
        <a className="nav-link customer-back" href={gym ? gymUrl(gym._id) : '/panel'}>{t("← Volver al panel")}</a>
        <div className="heading">
          <PageTitle gym={gym} eyebrow={gym?.name}>{t("Estadísticas")}</PageTitle>
        </div>
        {gym && user.role === 'administrador'
          ? <GymStatistics key={gym._id} gymId={gym._id} api={api} />
          : <p>{t("Esta página está disponible para administradores del centro de entrenamiento.")}</p>}
      </section>}
      {templatesPage && user && (staff && gym
        ? (newTemplatePage
          ? <NewWorkoutTemplate key={gym._id} gym={gym} api={api} />
          : <WorkoutTemplates key={gym._id} gym={gym} api={api} />)
        : <p>{t("Esta página está disponible para el personal del centro de entrenamiento.")}</p>)}
      {user && (clientActionPage || (!activityPage && !settingsPage && !plansPage && !customerPage && staff && gym && requestedClientId)) && <section>
        <a className="nav-link customer-back" href={gym ? gymUrl(gym._id) : '/panel'}>{t("← Volver al panel")}</a>
        <div className="heading">
          <PageTitle gym={gym} eyebrow={gym?.name}>{t("Ficha del cliente")}</PageTitle>
        </div>
        {selectedClient
          ? <ClientSheet retentionUserId={user.role === 'administrador' && !dashboard.managementRestricted ? user._id : null}
              client={selectedClient} gym={gym} today={dashboard.today} coverages={coverages}
              settingsUrl={paymentSettingsUrl} canUnlink={user.role === 'administrador'} onPayment={fields => save({ client: selectedClient }, fields)} />
          : <p>{t("El cliente solicitado no está disponible para tu cuenta.")}</p>}
      </section>}
      {!staffAgendaPage && !classAgendaPage && !guidedWorkoutPage && !activityPage && !clientActionPage && !settingsPage && !plansPage && !statisticsPage && !retentionPage && !templatesPage && !customerPage && staff && gym && !requestedClientId && <section>
        {user.role === 'operador' && <a className="nav-link customer-back" href={myCentersUrl}>{t("← Mis centros de entrenamiento")}</a>}
        {staffGyms.length > 1 && <label className="gym-picker">{t("Centro de entrenamiento")}
          <select value={gym._id} onChange={changeGym}>
            {staffGyms.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select>
        </label>}
        <div className="heading">
          <PageTitle gym={gym} eyebrow={gym.name + ' · ' + t(user.role === 'operador' ? 'colaborador' : user.role)}>{t("Socios")}</PageTitle>
          <div className="actions">
            {user.role !== 'operador' && dashboard.customerGyms.length > 0 && <a className="nav-link" href={myCentersUrl}>{t("Mis centros de entrenamiento")}</a>}
            {dashboard.hasClassAgenda && <a className="plan-contact-link" href={gymUrl(gym._id) + '/agenda'}>{t("Ver agenda")}</a>}
            {user.role === 'administrador' && !dashboard.managementRestricted &&
              <a className="plan-contact-link" href={gymUrl(gym._id) + '/analizar-socios'}>{t("Analizar socios")}</a>}
            <a className="plan-contact-link" href={gymUrl(gym._id) + '/plantillas'}>{t("Plantillas de rutinas")}</a>
            <button onClick={openClientEditor}>{t("Vincular socio")}</button>
          </div>
        </div>
        <MemberSearch label={t("Buscar cliente")} query={query} onQueryChange={setQuery}
          isSearching={isSearching} hasMembers={dashboard.clients.length > 0} resultCount={clients.length}
          status={status} onStatusChange={setStatus} statuses={statuses}>
          <ul className="clients client-list">
            {clients.map(client => <ClientRow key={gym._id + ':' + client._id} client={client} gymId={gym._id} />)}
          </ul>
        </MemberSearch>
      </section>}
      </>}
    </main>
    {publicEntryPage && <PublicFooter />}
    {workout && gym && <Workout gymId={gym._id} client={workout.client} api={api} onClose={() => setWorkout(null)} />}
    {edit && <Editor key={edit.role} edit={edit} currency={gym?.currency} onClose={() => setEdit(null)} onSave={save} />}
  </>
}
