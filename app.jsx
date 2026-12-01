import { useLanguage } from './language.jsx'
import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import Workout from './workout.jsx'
import WorkoutActivity from './workout-activity.jsx'
import GymStatistics from './gym-statistics.jsx'
import Profile, { preparePhoto } from './profile.jsx'
import WorkoutTemplates, { NewWorkoutTemplate } from './workout-templates.jsx'

const googleMessages = {
  failed: 'No se pudo ingresar con Google. Volvé a intentarlo con una cuenta de Gmail o Google Workspace.',
  cancelled: 'Se canceló el ingreso con Google.',
  unavailable: 'El ingreso con Google no está disponible.'
}
function loginReturnPath(value) {
  return typeof value === 'string' &&
    /^\/(?:gimnasios|mis-gimnasios|perfil|configuracion|actividad|editar-plan|registrar-pago|historial-pagos)(?:[/?#]|$)/.test(value) &&
    !/[\\\r\n]/.test(value) ? value : null
}
function readGoogleNotice() {
  const match = /^\/acceso\/google\/(failed|cancelled|unavailable)\/?$/.exec(window.location.pathname)
  if (!match) return ''
  const next = loginReturnPath(sessionStorage.getItem('googleLoginReturn'))
  sessionStorage.removeItem('googleLoginReturn')
  window.history.replaceState(null, '', next ? '/login?' + new URLSearchParams({ next }) : '/login')
  return googleMessages[match[1]]
}

const gymUrl = gymId => '/gimnasios/' + gymId
const clientUrl = (gymId, clientId) => gymUrl(gymId) + '/clientes/' + clientId
const customerGymUrl = gymId => '/mis-gimnasios/' + gymId

const currencyFormat = (currency, locale = 'es-AR') => new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'code' })
const fractionalDigits = formatter => formatter.resolvedOptions().maximumFractionDigits
function formatAmount(payment, locale, t) {
  if (payment.amount_minor === null) return t('Sin importe registrado')
  const format = currencyFormat(payment.currency, locale)
  return format.format(payment.amount_minor / 10 ** fractionalDigits(format))
}
const kinds = { membresia: 'Membresía', actividad: 'Actividad' }
const paymentKind = (item, t) => t(kinds[item.kind]) + (item.requires_membership ? t(' · Requiere membresía') : '')
const statuses = ['Por vencer', 'Vencido', 'Vigente', 'Sin pagos', 'Programado']
const formatDate = date => date.split('-').reverse().join('/')
const formValues = event => Object.fromEntries(new FormData(event.currentTarget))

async function api(path, data) {
  const options = data === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }
  const response = await fetch('/api/' + path, options)
  const result = await response.json()
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}

function MemberAvatar({ client, gymId }) {
  const [unavailable, setUnavailable] = useState(false)
  return <span className="member-avatar" aria-hidden="true">
    {client.hasPhoto && !unavailable
      ? <img src={'/api/gyms/' + gymId + '/members/' + client._id + '/photo'} alt="" loading="lazy"
          onError={() => setUnavailable(true)} />
      : <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="8" r="4" /><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z" />
        </svg>}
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
    <div className="member-heading">
      <MemberAvatar client={client} gymId={gymId} />
      <div className="client-identity">
        <a className="client-name" href={clientUrl(gymId, client._id)}>{client.name}</a>
        <p className="muted">{client.email}</p>
        {lastCheckIn && <p className="muted">{t("Último ingreso:") + ' '} <time dateTime={lastCheckIn}>{activityDate(locale).format(new Date(lastCheckIn))}</time></p>}
      </div>
    </div>
    <div className="client-check-in">
      <button type="button" className="secondary" disabled={checkingIn} onClick={checkIn}
        aria-label={t("Registrar ingreso de ") + client.name}>
        {checkingIn ? t("Registrando…") : t("Registrar ingreso")}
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
  ['plan', 'Editar plan'],
  ['pago', 'Registrar pago'],
  ['historial', 'Historial de pagos']
]

function currentClientView() {
  const view = window.location.pathname.split('/').filter(Boolean).at(4)
  return clientViews.some(([key]) => key === view) ? view : 'datos'
}

function ClientSheet({ client, gym, today, coverages, settingsUrl, onPayment, canUnlink }) {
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
        <ClientDetails client={client} />
        {canUnlink && <UnlinkClient client={client} gym={gym} />}
      </>}
      {view === 'plan' && <Workout gymId={gym._id} client={client} staff api={api} />}
      {view === 'pago' && <PaymentPage client={client} gym={gym} today={today} coverages={coverages} settingsUrl={settingsUrl} onSave={onPayment} />}
      {view === 'historial' && <section>
        <h2>{t("Historial de pagos")}</h2>
        <PaymentRecords payments={client.payments} staff />
      </section>}
    </div>
  </div>
}

function UnlinkClient({ client, gym }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('users/unlink', { gymId: gym._id, clientId: client._id })
      window.location.assign(gymUrl(gym._id))
    } catch (error) {
      setError(error.message)
      setBusy(false)
    }
  }

  return <div className="unlink-client">
    <button className="secondary" onClick={() => { setError(''); dialog.current.showModal() }}>{t("Desvincular del gimnasio")}</button>
    <dialog ref={dialog} aria-labelledby={'unlink-title-' + client._id} onCancel={event => { if (busy) event.preventDefault() }}>
      <h2 id={'unlink-title-' + client._id}>{t("Desvincular a") + ' '} {client.name}</h2>
      <p>{t("Dejará de tener acceso a este gimnasio. Su cuenta y su historial se conservan.")}</p>
      {error && <p className="error" role="alert">{t(error)}</p>}
      <form onSubmit={confirm}>
        <div className="actions">
          <button type="button" className="secondary" disabled={busy} onClick={() => dialog.current.close()}>{t("Cancelar")}</button>
          <button disabled={busy}>{t("Desvincular")}</button>
        </div>
      </form>
    </dialog>
  </div>
}

function ClientDetails({ client }) {
  const { t } = useLanguage()
  return <article>
    <div className="client-head">
      <div className="client-identity">
        <h2>{client.name}</h2>
        <p className="muted">{client.email}</p>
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
    {client.inviteCode && <p className="account-code">{t("Código de invitación") + ' '} <code>{client.inviteCode}</code></p>}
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

function GymLogo({ gym }) {
  if (!gym.logoVersion) return null
  return <img className="gym-logo" alt="" src={'/api/gyms/' + gym._id + '/logo?v=' + gym.logoVersion} />
}

function CustomerHome({ gyms, staffGym, canCreate, onCreate }) {
  const { t } = useLanguage()
  return <section>
    <div className="heading">
      <h1>{t("Mis gimnasios")}</h1>
      <div className="actions">
        <a className="nav-link" href="/actividad">{t("Actividad")}</a>
        {staffGym && <a className="nav-link" href={gymUrl(staffGym._id)}>{t("Ir al panel de gestión")}</a>}
      </div>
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
      <h2>{t("Todavía no tenés gimnasios vinculados")}</h2>
      <p>{t("Pedile a tu gimnasio que te vincule con el correo que usaste para ingresar.")}</p>
      {canCreate && <button className="secondary" onClick={onCreate}>{t("Crear gimnasio")}</button>}
    </section>}
  </section>
}

function CustomerGym({ gym, client, today, workoutActivity, onWorkout }) {
  const { t } = useLanguage()
  return <section>
    <a className="nav-link customer-back" href="/mis-gimnasios">{t("← Mis gimnasios")}</a>
    <div className="heading">
      <div className="gym-identity"><GymLogo gym={gym} />
        <div><h1>{gym.name}</h1><p className="muted">{t("Tus pagos y tu plan de entrenamiento")}</p></div>
      </div>
      <div className="actions">
        <a className="nav-link" href="/actividad">{t("Actividad")}</a>
        <button className="secondary" onClick={() => onWorkout({ client })}>{t("Ver mi plan")}</button>
        <a className="plan-upgrade-link" href={customerGymUrl(gym._id) + '/rutina'}>{t("Iniciar rutina del día")}</a>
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

const activityDate = locale => new Intl.DateTimeFormat(locale, {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Argentina/Buenos_Aires'
})
const eventNames = { inicio: 'Rutina iniciada', fin: 'Rutina completada', pago: 'Pago registrado' }

function CustomerActivity() {
  const { t, locale } = useLanguage()
  const [events, setEvents] = useState(null)
  const [kind, setKind] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    api('activity').then(result => { if (active) setEvents(result.events) })
      .catch(error => { if (active) setError(error.message) })
    return () => { active = false }
  }, [])

  const visibleEvents = kind ? events?.filter(event => event.kind === kind) : events
  return <section>
    <a className="nav-link customer-back" href="/mis-gimnasios">{t("← Mis gimnasios")}</a>
    <div className="heading">
      <h1>{t("Actividad")}</h1>
      <label className="activity-filter">{t("Tipo de actividad")}
        <select value={kind} onChange={event => setKind(event.target.value)}>
          <option value="">{t("Todas")}</option>
          <option value="pago">{t("Pagos")}</option>
          <option value="inicio">{t("Rutinas iniciadas")}</option>
          <option value="fin">{t("Rutinas completadas")}</option>
        </select>
      </label>
    </div>
    <div className="card activity-card">
      {error && <p className="error" role="alert">{t(error)}</p>}
      {!events && !error && <p role="status">{t("Cargando actividad…")}</p>}
      {visibleEvents && (visibleEvents.length ? <ul className="activity-list">
        {visibleEvents.map(event => <li key={event.kind + ':' + event._id}>
          <div>
            <strong>{t(eventNames[event.kind])}</strong>
            <p className="muted">{event.gym_name}</p>
            {event.kind === 'pago' && <p>{event.coverage_name} · {formatAmount(event, locale, t)}</p>}
          </div>
          <time className="muted" dateTime={event.occurred_at}>{event.occurred_at.length === 10
            ? formatDate(event.occurred_at) : activityDate(locale).format(new Date(event.occurred_at))}</time>
        </li>)}
      </ul> : <p role="status">{kind ? t("No hay registros de este tipo.") : t("Todavía no hay rutinas ni pagos registrados.")}</p>)}
    </div>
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

function PaymentPage({ client, gym, today, coverages, settingsUrl, onSave }) {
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
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <section className="client-action-page">
    <h2>{t("Registrar pago")}</h2>
    {error && <p className="error" role="alert">{t(error)}</p>}
    {!active.length ? <>
      <p>{t("Para registrar un pago, el gimnasio necesita al menos una opción de pago activa.")}</p>
      {settingsUrl ? <a className="nav-link" href={settingsUrl}>{t("Ir a opciones de pago")}</a>
        : <p>{t("Pedile a un administrador que active una opción de pago.")}</p>}
    </> : <form onSubmit={submit}>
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
      <label>{t("Fecha de fin")}<input name="end" type="date" value={end} onChange={event => setEnd(event.target.value)} required /></label>
      <label>{t("Importe pagado (")}{gym.currency})<input name="amount" {...moneyFields(gym.currency, t)} value={amount}
        onChange={event => setAmount(event.target.value)} required /></label>
      <div className="actions">
        <button disabled={busy}>{t("Guardar pago")}</button>
      </div>
    </form>}
  </section>
}

function Editor({ edit, currency, onClose, onSave }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const gym = edit.role === 'gym'
  const signup = Boolean(edit.kind)
  const coverage = edit.role === 'coverage'
  const [coverageKind, setCoverageKind] = useState('actividad')
  useEffect(() => { dialog.current.showModal() }, [])

  if (edit.role === 'capacity') {
    return <dialog ref={dialog} aria-labelledby="editor-title" onClose={onClose}>
      <h2 id="editor-title">{t("Conseguir más espacio")}</h2>
      <p>{t("El gimnasio alcanzó el límite de socios de su plan.")}</p>
      {!edit.plansUrl && <p>{t("Pedile a un administrador del gimnasio que mejore el plan.")}</p>}
      <div className="actions">
        <button type="button" className="secondary" onClick={onClose}>{t("Cerrar")}</button>
        {edit.plansUrl && <a className="plan-upgrade-link" href={edit.plansUrl}>{t("Mejorar plan")}</a>}
      </div>
    </dialog>
  }

  async function submit(event) {
    event.preventDefault()
    const fields = formValues(event)
    setBusy(true)
    setError('')
    try {
      await onSave(edit, fields)
    } catch (error) {
      setError(error.message)
      setBusy(false)
    }
  }

  return <dialog ref={dialog} aria-labelledby="editor-title" onCancel={event => {
    event.preventDefault()
    if (!busy) onClose()
  }}>
    <h2 id="editor-title">{t(edit.title)}</h2>
    {error && <p className="error" role="alert">{t(error)}</p>}
    <form onSubmit={submit}>
      {coverage ? <>
        <label>{t("Nombre")}<input name="name" defaultValue={edit.coverage?.name} maxLength={120} required /></label>
        <label>{t("Descripción")}<textarea name="description" defaultValue={edit.coverage?.description} maxLength={500} rows={3} /></label>
        <label>{t("Cantidad de meses")}<input name="months" type="number" min="1" max="120" step="1"
          defaultValue={edit.coverage?.months ?? 1} required /></label>
        <label>{t("Precio (")}{currency})<input name="price" {...moneyFields(currency, t)} defaultValue={priceInput(edit.coverage, currency)} required /></label>
        {edit.coverage && <p className="muted">{paymentKind(edit.coverage, t)}</p>}
        {!edit.coverage && <label>{t("Tipo de pago")}<select name="kind" value={coverageKind} onChange={event => setCoverageKind(event.target.value)}>
          {Object.entries(kinds).map(([kind, label]) => <option key={kind} value={kind}>{t(label)}</option>)}
        </select></label>}
        {!edit.coverage && coverageKind === 'actividad' && <label className="checkbox-field">
          <input type="checkbox" name="requiresMembership" /> {' ' + t("Requiere membresía")}
        </label>}
      </> : signup ? <>
        <label>{t("Nombre completo")}<input name="name" autoComplete="name" maxLength={120} required /></label>
        {edit.kind === 'gimnasio' && <label>{t("Nombre del gimnasio")}<input name="gymName" maxLength={120} required /></label>}
        <label>{t("Correo electrónico")}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>{t("Contraseña")}<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
        <label>{t("Código de invitación (si ya te vinculó un gimnasio)")}<input name="inviteCode" autoComplete="off" maxLength={22} /></label>
      </> : gym ? <label>{t("Nombre del gimnasio")}<input name="name" maxLength={120} required /></label> : <>
        <label>{edit.role === 'cliente' ? t("Nombre (opcional)") : t("Nombre completo")}
          <input name="name" autoComplete="off" maxLength={120} required={edit.role === 'operador'} />
        </label>
        <label>{t("Correo electrónico")}<input name="email" type="email" autoComplete="off" maxLength={254} required /></label>
        {edit.role === 'operador' && <label>{t("Contraseña inicial (solo para una cuenta nueva)")}<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} /></label>}
      </>}
      <div className="actions">
        <button type="button" className="secondary" onClick={onClose} disabled={busy}>{t("Cancelar")}</button>
        <button disabled={busy}>{signup ? t("Crear cuenta") : t("Guardar")}</button>
      </div>
    </form>
  </dialog>
}

function GymSettings({ gym, dashboard, coverages, operators, currencies, busy, onSaveDetails, onCreateCoverage, onEditCoverage, onToggleCoverage, onCreateOperator }) {
  const { t, locale } = useLanguage()
  const [preparingLogo, setPreparingLogo] = useState(false)
  const [logoError, setLogoError] = useState('')
  const currencyNames = new Intl.DisplayNames([locale], { type: 'currency' })
  const activeCoverages = coverages.filter(item => item.active)
  const archivedCoverages = coverages.filter(item => !item.active)
  async function saveDetails(event) {
    event.preventDefault()
    if (busy || preparingLogo) return
    const { logoFile, ...fields } = formValues(event)
    setLogoError('')
    setPreparingLogo(true)
    try {
      if (logoFile?.size) {
        const canvas = await preparePhoto(logoFile)
        fields.logo = canvas.toDataURL('image/jpeg', .82).split(',')[1]
      }
      await onSaveDetails(fields)
    } catch (error) {
      setLogoError(error.message)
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
          {item.months && <span>{item.months} {item.months === 1 ? t('mes') : t('meses')}</span>}
          {item.price_minor != null && <span>{formatAmount({ amount_minor: item.price_minor, currency: item.price_currency }, locale, t)}</span>}
        </div>
        <div className="actions">
          <button className="secondary" disabled={busy} onClick={() => onEditCoverage(item)}
            aria-label={t("Editar ") + item.name}>{t("Editar")}</button>
          <button className="secondary" disabled={busy} onClick={() => onToggleCoverage(item)}
            aria-label={(item.active ? t("Desactivar ") : t("Activar ")) + item.name}>
            {item.active ? t("Desactivar") : t("Activar")}
          </button>
        </div>
      </li>)}
    </ul>
  }
  return <section>
    <div className="heading settings-heading">
      <div><p className="muted">{gym.name}</p><h1>{t("Configuración del gimnasio")}</h1></div>
      <a className="nav-link" href={gymUrl(gym._id)}>{t("Volver al panel")}</a>
    </div>
    <section className="card member-capacity" aria-label={t("Capacidad del plan")}>
      <dl className="member-counts">
        <div><dt>{t("Cantidad de socios")}</dt><dd>{dashboard.memberCount}/{dashboard.memberLimit}</dd></div>
      </dl>
      {dashboard.subscriptionOffer && <a className="plan-upgrade-link" href={gymUrl(gym._id) + '/planes'}>{t("Mejorar plan")}</a>}
    </section>
    <div className="settings-grid">
      <section className="card settings-card">
        <h2>{t("Datos del gimnasio")}</h2>
        <form key={[gym.name, gym.currency, gym.logoVersion].join(':')} onSubmit={saveDetails}>
          <label>{t("Nombre del gimnasio")}<input name="name" defaultValue={gym.name} maxLength={120} required /></label>
          <label>{t("Moneda")}<select name="currency" defaultValue={gym.currency} required>
            {currencies.map(code => <option key={code} value={code}>{code} · {currencyNames.of(code)}</option>)}
          </select></label>
          <GymLogo gym={gym} />
          <label>{t("Logo del gimnasio")}<input name="logoFile" type="file" accept="image/jpeg,image/png,image/webp" />
            <small className="muted">{t("JPEG, PNG o WebP de hasta 10 MB.")}</small>
          </label>
          {logoError && <p role="alert">{t(logoError)}</p>}
          <button disabled={busy || preparingLogo}>{t("Guardar datos")}</button>
        </form>
      </section>
      <section className="card settings-card" id="opciones-de-pago">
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
    </div>
    <section className="card settings-card operator-settings">
      <div className="settings-card-header">
        <h2>{t("Operadores")}</h2>
        <button onClick={onCreateOperator}>{t("Nuevo operador")}</button>
      </div>
      {operators.length ? <ul className="coverage-list">
        {operators.map(operator => <li key={operator._id} className="operator-row">
          <strong>{operator.name}</strong>
          <span className="muted">{operator.email}</span>
        </li>)}
      </ul> : <p className="muted">{t("Todavía no hay operadores en este gimnasio.")}</p>}
    </section>
  </section>
}

function readRoute() {
  const [root, rawGymId, subsection, rawClientId] = window.location.pathname.split('/').filter(Boolean)
  const id = value => /^[a-f0-9]{24}$/i.test(value ?? '') ? value.toLowerCase() : null
  const gymId = root === 'gimnasios' || root === 'mis-gimnasios' ? id(rawGymId) : null
  const clientId = root === 'gimnasios' && subsection === 'clientes' ? id(rawClientId) : null
  const section = root === 'gimnasios' && subsection === 'planes' && rawClientId === 'contacto'
    ? 'planes/contacto'
    : root === 'gimnasios' && subsection === 'plantillas' && rawClientId === 'nueva'
      ? 'plantillas/nueva'
    : root === 'mis-gimnasios' && subsection === 'rutina' ? 'rutina'
      : root === 'gimnasios' ? subsection ?? '' : root ?? ''
  return { section, gymId, clientId }
}

function SubscriptionOffer({ gymId, offer, memberCount, managementRestricted, onUpdated }) {
  const { t, locale } = useLanguage()
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState('')
  const [quote, setQuote] = useState(null)
  const price = currencyFormat(offer.currency, locale)
  const number = new Intl.NumberFormat(locale)
  async function checkout(memberLimit, dueToday) {
    setBusy(memberLimit ?? 'pending')
    setError('')
    try {
      const { checkoutUrl, updated } = await api('subscriptions/checkout', { gymId, memberLimit, dueToday })
      if (checkoutUrl) window.location.assign(checkoutUrl)
      if (updated) {
        await onUpdated()
        setBusy(null)
      }
    } catch (error) {
      setError(error.message)
      setBusy(null)
    }
  }
  return <div className="subscription-offer">
    {offer.currentLimit !== null && <p className="muted">{t("Tu plan vigente admite") + ' '} {number.format(offer.currentLimit)} {' ' + t("socios.")}
      {offer.renewalCancelled
        ? t(" La renovación está cancelada. Podés contratar una nueva suscripción con el precio mensual indicado.")
        : t(" Los aumentos de plan tienen un pago proporcional por lo que queda del ciclo.")}</p>}
    {!offer.checkoutEnabled && <p role="status">{t("Falta configurar el checkout de prueba.")}</p>}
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
            Boolean(offer.pendingLimit && offer.pendingLimit !== plan.memberLimit) ||
            Boolean(offer.upgradePendingLimit && offer.upgradePendingLimit !== plan.memberLimit) ||
            Boolean(offer.changingTo && offer.changingTo !== plan.memberLimit)}>
          {busy === plan.memberLimit ? t("Procesando…") : current ? t("Plan vigente") :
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
        {busy === 'pending' ? t("Preparando checkout…") : t("Continuar pago pendiente")}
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
      <button disabled={busy || plan.dueToday === null} onClick={onPay}>{busy ? t("Preparando pago…") : t("Ir a Mercado Pago")}</button>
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
    const data = formValues(event)
    setBusy(true)
    setError('')
    try {
      await api('subscriptions/contact', { ...data, gymId, quantity: Number(data.quantity) })
      setSent(true)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return <section className="subscription-contact" aria-label={t("Formulario de contacto")}>
    {sent ? <p role="status">{t("Recibimos tu consulta.")}</p> : <form onSubmit={submit}>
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
      <button disabled={busy}>{busy ? t("Enviando…") : t("Enviar consulta")}</button>
    </form>}
  </section>
}

export default function App({ section: initialSection = '' }) {
  const { t, changeLanguage } = useLanguage()
  const [selection, setSelection] = useState({ section: initialSection, gymId: null, clientId: null })
  const { section, gymId: initialGymId, clientId: requestedClientId } = selection
  const settingsPage = section === 'configuracion'
  const profilePage = section === 'perfil'
  const statisticsPage = section === 'estadisticas'
  const newTemplatePage = section === 'plantillas/nueva'
  const templatesPage = section === 'plantillas' || newTemplatePage
  const planContactPage = section === 'planes/contacto'
  const plansPage = section === 'planes' || planContactPage
  const customerPage = section === 'mis-gimnasios'
  const guidedWorkoutPage = section === 'rutina'
  const activityPage = section === 'actividad'
  const clientActionPage = ['clientes', 'editar-plan', 'registrar-pago', 'historial-pagos'].includes(section)
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [googleEnabled, setGoogleEnabled] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [edit, setEdit] = useState(null)
  const [workout, setWorkout] = useState(null)
  async function refresh(gymId = initialGymId) {
    try {
      const params = new URLSearchParams(window.location.search)
      const returningFromCheckout = params.has('preapproval_id') || params.get('upgrade') === '1' || /^1(?:\?|$)/.test(params.get('checkout') ?? '')
      const result = await api(gymId ? 'dashboard/' + gymId + (returningFromCheckout ? '?checkout=1' : '') : 'dashboard')
      changeLanguage(result.user.language)
      if (window.location.pathname === '/login') {
        const next = loginReturnPath(params.get('next'))
        window.location.replace(next ?? (gymId ? gymUrl(gymId) : '/panel'))
        return
      }
      if (!gymId && window.location.pathname === '/panel') {
        const next = loginReturnPath(sessionStorage.getItem('googleLoginReturn'))
        sessionStorage.removeItem('googleLoginReturn')
        if (next) {
          window.location.replace(next)
          return
        }
      }
      if (!gymId && window.location.pathname === '/panel' && result.gyms.length === 1 && result.customerGyms.length === 1) {
        window.location.replace(customerGymUrl(result.customerGyms[0]._id))
        return
      }
      setDashboard(result)
    } catch (error) {
      if (error.status === 403 && gymId) {
        const fallback = await api('dashboard')
        changeLanguage(fallback.user.language)
        setDashboard({ ...fallback, gym: null })
        return
      }
      if (error.status !== 401) throw error
      setDashboard(null)
      const { pathname, search, hash } = window.location
      if (pathname !== '/login') {
        const next = loginReturnPath(pathname + search + hash)
        window.location.replace(next ? '/login?' + new URLSearchParams({ next }) : '/login')
      } else if (new URLSearchParams(search).get('registro') === '1') {
        setEdit({ kind: 'gimnasio', title: t("Crear cuenta de gimnasio") })
      }
    }
  }

  useEffect(() => {
    setNotice(readGoogleNotice())
    const route = readRoute()
    setSelection(route)
    api('auth/google/status').then(result => setGoogleEnabled(result.enabled)).catch(() => {})
    refresh(route.gymId).catch(error => setNotice(error.message)).finally(() => setLoading(false))
  }, [])

  async function signIn(event) {
    event.preventDefault()
    const fields = formValues(event)
    setBusy(true)
    setNotice('')
    try {
      await api('login', fields)
      await refresh()
    } catch (error) {
      setNotice(error.message)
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
    window.location.replace('/login')
  }

  async function save(edit, fields) {
    if (edit.kind) {
      const { gymId } = await api('signup', { ...fields, kind: edit.kind })
      setEdit(null)
      const confirmation = t("Cuenta creada.")
      setNotice(confirmation)
      await refresh(gymId).catch(error => setNotice(confirmation + ' ' + error.message))
      return
    }
    let gymId = dashboard.gym?._id
    try {
      if (edit.role === 'gym') {
        ({ gymId } = await api('gyms', fields))
      } else if (edit.role === 'coverage') await api('coverages', {
        ...fields, gymId, coverageId: edit.coverage?._id, currency: dashboard.gym.currency,
        months: Number(fields.months), requiresMembership: fields.requiresMembership === 'on'
      })
      else if (edit.client) await api('payments', {
        ...fields, gymId, currency: dashboard.gym.currency, coverageId: fields.coverageId, clientId: edit.client._id
      })
      else await api('users', { ...fields, gymId, role: edit.role })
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
    setEdit(null)
    const confirmation = edit.role === 'gym' ? t("Gimnasio creado.") : edit.client
      ? t("Pago registrado.") : edit.role === 'coverage' ? (edit.coverage ? t("Opción de pago actualizada.") : t("Opción de pago creada.")) : t("Cuenta vinculada al gimnasio.")
    setNotice(confirmation)
    await refresh(gymId).catch(error => setNotice(confirmation + ' ' + error.message))
  }

  const user = dashboard?.user
  const staff = user?.role === 'operador' || user?.role === 'administrador'
  const gym = dashboard?.gym
  const restricted = Boolean(dashboard?.managementRestricted && !activityPage && !customerPage && !plansPage && !guidedWorkoutPage)
  function showCapacityDialog() {
    setEdit({ role: 'capacity', plansUrl: dashboard.subscriptionOffer ? gymUrl(gym._id) + '/planes' : null })
  }
  function openClientEditor() {
    if (dashboard.memberCount >= dashboard.memberLimit) showCapacityDialog()
    else setEdit({ title: t("Vincular cliente"), role: 'cliente' })
  }
  const coverages = dashboard?.coverages ?? []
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
      } else setNotice(error.message)
    } finally {
      setUpdatingSettings(false)
    }
  }
  const staffGyms = dashboard?.gyms.filter(item => item.role !== 'cliente') ?? []
  const customerDetail = !guidedWorkoutPage && !activityPage && !clientActionPage && !settingsPage && !plansPage && !statisticsPage && !templatesPage && user?.role === 'cliente' && String(gym?._id) === initialGymId
  const customerHome = !guidedWorkoutPage && !activityPage && !clientActionPage && !settingsPage && !plansPage && !statisticsPage && !templatesPage && user && !customerDetail && (customerPage || !staff)
  const managementGym = staffGyms[0]
  const canCreateGym = Boolean(user && !dashboard.gyms.length)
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
  const search = query.trim().toLowerCase()
  const canShowClients = search.length >= 2
  const clients = canShowClients ? dashboard?.clients.filter(client => !staff || (
    (dashboard.managementRestricted || !status || client.status === status || client.periods.some(period => period.status === status)) &&
    (client.name + ' ' + client.email).toLowerCase().includes(search)
  )) : []

  return <>
    <Head><title>{t("Gestión del gimnasio")}</title></Head>
    <header><div className="bar">
      <a className={gym?.logoVersion ? 'brand brand-with-gym-logo' : 'brand'} href={user ? '/panel' : '/'}>
        {gym?.logoVersion && <GymLogo gym={gym} />}
        Gimancio
      </a>
      {user && <div className="header-actions">
        {gym && user.role === 'administrador' && !dashboard.managementRestricted && <nav className="header-actions" aria-label={t("Administración del gimnasio")}>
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
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" /><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2" />
          </svg>
        </a>
        <button type="button" className="header-icon-link header-icon-button" onClick={signOut} disabled={busy}
          aria-label={t("Cerrar sesión")} title={t("Cerrar sesión")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 4H5v16h5m3-8h8m-4-4 4 4-4 4" />
          </svg>
        </button>
      </div>}
    </div></header>
    <main className={user ? 'workspace' : 'entry'}>
      <p role="status">{loading ? t("Cargando…") : t(notice)}</p>
      {!loading && !user && section === 'login' && <section className="card login">
        <h1>{t("Ingresá a tu cuenta")}</h1>
        <form onSubmit={signIn}>
          <label>{t("Correo electrónico")}<input name="email" type="email" autoComplete="username" required /></label>
          <label>{t("Contraseña")}<input name="password" type="password" autoComplete="current-password" required /></label>
          <button disabled={busy}>{t("Ingresar")}</button>
        </form>
        <div className="signup-actions">
          <button className="secondary" onClick={() => setEdit({ kind: 'gimnasio', title: t("Crear cuenta de gimnasio") })}>{t("Crear cuenta de gimnasio")}</button>
          <button className="secondary" onClick={() => setEdit({ kind: 'cliente', title: t("Crear cuenta de cliente") })}>{t("Crear cuenta de cliente")}</button>
        </div>
        {googleEnabled && <a className="google-login" href="/api/auth/google" onClick={() => {
          const next = loginReturnPath(new URLSearchParams(window.location.search).get('next'))
          if (next) sessionStorage.setItem('googleLoginReturn', next)
          else sessionStorage.removeItem('googleLoginReturn')
        }}>{t("Continuar con Google")}</a>}
      </section>}
      {profilePage ? (user && <Profile api={api} />) : restricted ? <section>
        {staffGyms.length > 1 && <label className="gym-picker">{t("Gimnasio")}
          <select value={gym._id} onChange={changeGym}>
            {staffGyms.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select>
        </label>}
        <div className="heading">
          <div><p className="muted">{gym.name}</p><h1>{t("Reducí la cantidad de socios")}</h1></div>
        </div>
        <section className="card member-capacity" aria-label={t("Capacidad del plan")}>
          <dl className="member-counts">
            <div><dt>{t("Cantidad de socios")}</dt><dd>{dashboard.memberCount}/{dashboard.memberLimit}</dd></div>
          </dl>
          <p>{user.role === 'administrador'
            ? t("Desvinculá socios o elegí un plan con más cupos para volver a gestionar el gimnasio.")
            : t("Un administrador debe desvincular socios hasta llegar al límite del plan.")}</p>
          {dashboard.subscriptionOffer && <a className="plan-upgrade-link" href={gymUrl(gym._id) + '/planes'}>{t("Mejorar plan")}</a>}
        </section>
        <div className="card filters">
          <label>{t("Buscar socio")}<input type="search" placeholder={t("Nombre o correo")} value={query}
            onChange={event => setQuery(event.target.value)} /></label>
        </div>
        {!canShowClients ? <p className="muted">{t("Escribí al menos dos caracteres para buscar socios.")}</p> :
          clients.length ? <ul className="clients client-list restricted-client-list">
          {clients.map(client => <li className="card client-row" key={client._id}>
            <div className="member-heading"><MemberAvatar client={client} gymId={gym._id} />
              <div className="client-identity"><strong>{client.name}</strong><p className="muted">{client.email}</p></div>
            </div>
            {user.role === 'administrador' && <UnlinkClient client={client} gym={gym} />}
          </li>)}
        </ul> : <p className="muted">{t("No se encontraron socios.")}</p>}
      </section> : <>
      {activityPage && user && <CustomerActivity />}
      {customerHome && <CustomerHome gyms={dashboard.customerGyms} staffGym={managementGym} canCreate={canCreateGym}
        onCreate={() => setEdit({ title: t("Crear gimnasio"), role: 'gym' })} />}
      {customerDetail && dashboard.clients.length > 0 && <CustomerGym gym={gym} client={dashboard.clients[0]}
        today={dashboard.today} workoutActivity={dashboard.workoutActivity} onWorkout={setWorkout} />}
      {guidedWorkoutPage && user && <>
        <a className="nav-link customer-back" href={gym && user.role === 'cliente' ? customerGymUrl(gym._id) : '/mis-gimnasios'}>
          {t("← Mis gimnasios")}
        </a>
        {gym && user.role === 'cliente'
          ? <Workout key={gym._id} gymId={gym._id} guided api={api} />
          : <p role="alert">{t("No tenés acceso a la rutina de este gimnasio.")}</p>}
      </>}
      {settingsPage && user && (gym && user.role === 'administrador'
        ? <GymSettings gym={gym} dashboard={dashboard} coverages={coverages} operators={dashboard.operators} currencies={dashboard.currencies} busy={updatingSettings}
            onCreateOperator={() => setEdit({ title: t("Nuevo operador"), role: 'operador' })}
            onSaveDetails={fields => updateSettings('gyms/settings', fields, t("Datos del gimnasio guardados."))}
            onCreateCoverage={() => setEdit({ title: t("Nueva opción de pago"), role: 'coverage' })}
            onEditCoverage={coverage => setEdit({ title: t("Editar opción de pago"), role: 'coverage', coverage })}
            onToggleCoverage={item => updateSettings('coverages/availability',
              { coverageId: item._id, active: !item.active }, item.active ? t("Opción desactivada.") : t("Opción activada."))} />
        : <section className="card">
          <h1>{t("Configuración del gimnasio")}</h1>
          <p>{t("Esta página está disponible para administradores del gimnasio.")}</p>
          <a className="nav-link" href="/panel">{t("Volver al panel")}</a>
        </section>)}
      {plansPage && user && <section>
        <a className="nav-link customer-back" href={gym ? gymUrl(gym._id) + (planContactPage ? '/planes' : '') : '/panel'}>
          {planContactPage && gym ? t("← Volver a planes") : t("← Volver al panel")}
        </a>
        <div className="heading">
          {gym && <p className="muted">{gym.name}</p>}
          <h1>{planContactPage ? t("Formulario de contacto") : t("Planes mensuales")}</h1>
        </div>
        <div className="card">
          {gym && dashboard.subscriptionOffer
            ? (planContactPage
              ? <SubscriptionContact key={gym._id} gymId={gym._id} />
              : <SubscriptionOffer key={gym._id} gymId={gym._id} offer={dashboard.subscriptionOffer}
                  memberCount={dashboard.memberCount} managementRestricted={dashboard.managementRestricted} onUpdated={async () => {
                    await refresh(gym._id)
                    setNotice(t("Plan actualizado."))
                  }} />)
            : <p>{t("Esta página está disponible para administradores del gimnasio.")}</p>}
        </div>
      </section>}
      {statisticsPage && user && <section>
        <a className="nav-link customer-back" href={gym ? gymUrl(gym._id) : '/panel'}>{t("← Volver al panel")}</a>
        <div className="heading">
          <div>{gym && <p className="muted">{gym.name}</p>}<h1>{t("Estadísticas")}</h1></div>
        </div>
        {gym && user.role === 'administrador'
          ? <GymStatistics key={gym._id} gymId={gym._id} api={api} />
          : <p>{t("Esta página está disponible para administradores del gimnasio.")}</p>}
      </section>}
      {templatesPage && user && (staff && gym
        ? (newTemplatePage
          ? <NewWorkoutTemplate key={gym._id} gym={gym} api={api} />
          : <WorkoutTemplates key={gym._id} gym={gym} api={api} />)
        : <p>{t("Esta página está disponible para el personal del gimnasio.")}</p>)}
      {user && (clientActionPage || (!activityPage && !settingsPage && !plansPage && !customerPage && staff && gym && requestedClientId)) && <section>
        <a className="nav-link customer-back" href={gym ? gymUrl(gym._id) : '/panel'}>{t("← Volver al panel")}</a>
        <div className="heading">
          <div><p className="muted">{gym?.name}</p><h1>{t("Ficha del cliente")}</h1></div>
        </div>
        {selectedClient
          ? <ClientSheet client={selectedClient} gym={gym} today={dashboard.today} coverages={coverages}
              settingsUrl={paymentSettingsUrl} canUnlink={user.role === 'administrador'} onPayment={fields => save({ client: selectedClient }, fields)} />
          : <p>{t("El cliente solicitado no está disponible para tu cuenta.")}</p>}
      </section>}
      {!guidedWorkoutPage && !activityPage && !clientActionPage && !settingsPage && !plansPage && !statisticsPage && !templatesPage && !customerPage && staff && gym && !requestedClientId && <section>
        {staffGyms.length > 1 && <label className="gym-picker">{t("Gimnasio")}
          <select value={gym._id} onChange={changeGym}>
            {staffGyms.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select>
        </label>}
        <div className="heading">
          <div className="gym-identity"><GymLogo gym={gym} /><div><p className="muted">{gym.name} · {t(user.role)}</p><h1>{t("Socios")}</h1></div></div>
          <div className="actions">
            {dashboard.customerGyms.length > 0 && <a className="nav-link" href="/mis-gimnasios">{t("Mis gimnasios")}</a>}
            <a className="plan-contact-link" href={gymUrl(gym._id) + '/plantillas'}>{t("Plantillas de rutinas")}</a>
            <button onClick={openClientEditor}>{t("Vincular cliente")}</button>
          </div>
        </div>
        {staff && <div className="card filters">
          <label>{t("Buscar cliente")}<input type="search" placeholder={t("Nombre o correo")} value={query} onChange={event => setQuery(event.target.value)} /></label>
          <label>{t("Estado")}<select value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">{t("Todos los estados")}</option>
            {statuses.map(status => <option key={status} value={status}>{t(status)}</option>)}
          </select></label>
        </div>}
        {!canShowClients ? <p className="muted">{t("Escribí al menos dos caracteres para buscar socios.")}</p> :
          clients.length ? <ul className="clients client-list">
          {clients.map(client => <ClientRow key={gym._id + ':' + client._id} client={client} gymId={gym._id} />)}
        </ul> : <p className="muted">{t("No se encontraron socios.")}</p>}
      </section>}
      </>}
    </main>
    {workout && gym && <Workout gymId={gym._id} client={workout.client} api={api} onClose={() => setWorkout(null)} />}
    {edit && <Editor key={edit.role} edit={edit} currency={gym?.currency} onClose={() => setEdit(null)} onSave={save} />}
  </>
}
