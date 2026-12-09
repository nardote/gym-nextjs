import { LoadingSkeleton } from './loading-skeleton.jsx'
import { useEffect, useRef, useState } from 'react'
import { PageTitle } from './brand-mark.jsx'
import { gymUrl } from './center-routes.js'
import { useLanguage } from './language.jsx'
import { useToast } from './toast.jsx'
import PersonIcon from './person-icon.jsx'

const isClassFull = item => item.capacity != null && item.reservations.length >= item.capacity
const asDate = date => new Date(date + 'T00:00:00Z')

function moveDate(date, days) {
  const day = asDate(date)
  day.setUTCDate(day.getUTCDate() + days)
  return day.toISOString().slice(0, 10)
}

function ReservationCount({ item }) {
  const { t } = useLanguage()
  const count = item.reservations.length + '/' + (item.capacity ?? '—')
  const label = count + ' ' + t('lugares reservados')
  return <span className="staff-agenda-count" role="img" aria-label={isClassFull(item) ? label + '. ' + t('Cupo completo') : label}>
    <PersonIcon /> {count}
  </span>
}

export default function StaffClassAgenda({ gym, today, api }) {
  const { t, locale } = useLanguage()
  const showToast = useToast()
  const [week, setWeek] = useState(today)
  const [calendar, setCalendar] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [selectedKey, setSelectedKey] = useState(null)
  const [pending, setPending] = useState(null)
  const [removing, setRemoving] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const dialog = useRef(null)
  const confirmButton = useRef(null)
  const dialogTitle = useRef(null)
  const endpoint = 'gyms/' + gym._id + '/staff-class-agenda'
  const selected = calendar?.classes.find(item => item.key === selectedKey)
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'UTC' })
  const weekLabel = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

  useEffect(() => {
    let active = true
    api(endpoint + '?week=' + week)
      .then(result => { if (active) setCalendar(result) })
      .catch(error => { if (active) setLoadError(error.message) })
    return () => { active = false }
  }, [api, endpoint, week])

  useEffect(() => {
    if (pending) confirmButton.current?.focus()
  }, [pending])

  function changeWeek(days) {
    setCalendar(null)
    setLoadError('')
    setWeek(current => moveDate(current, days))
  }

  function openClass(item) {
    setSelectedKey(item.key)
    setPending(null)
    setCancelError('')
    dialog.current.showModal()
    dialogTitle.current.focus()
  }

  async function removeReservation() {
    if (!pending || removing) return
    const reservationId = pending._id
    setRemoving(true)
    setCancelError('')
    try {
      await api(endpoint + '/reservations/' + reservationId + '/cancel', {})
      setCalendar(current => ({
        ...current,
        classes: current.classes.map(item => item.key === selectedKey ? {
          ...item, reservations: item.reservations.filter(reservation => reservation._id !== reservationId)
        } : item)
      }))
      setPending(null)
      dialogTitle.current.focus()
      showToast('Reserva eliminada.')
    } catch (error) {
      setCancelError(error.message)
    } finally {
      setRemoving(false)
    }
  }

  function classHours(item) {
    return item.start + '–' + item.end + (item.endsNextDay ? ' (' + t('día siguiente') + ')' : '')
  }

  return <section>
    <a className="nav-link customer-back" href={gymUrl(gym._id)}>← {t('Volver al centro de entrenamiento')}</a>
    <div className="heading">
      <PageTitle gym={gym} eyebrow={gym.name}>{t('Agenda de clases')}</PageTitle>
    </div>
    <div className="actions staff-agenda-nav">
      <button type="button" className="secondary" onClick={() => changeWeek(-7)}>← {t('Semana anterior')}</button>
      <strong aria-live="polite">{weekLabel.formatRange(asDate(week), asDate(moveDate(week, 6)))}</strong>
      <button type="button" className="secondary" onClick={() => changeWeek(7)}>{t('Semana siguiente')} →</button>
    </div>
    {loadError && <p className="error" role="alert">{t(loadError)}</p>}
    {!calendar && !loadError && <LoadingSkeleton label={t('Cargando agenda…')} layout="calendar" />}
    {calendar && <>
      {!calendar.classes.length && <p role="status">{t('No hay clases programadas para este período.')}</p>}
      <div className="staff-agenda-week">
        {calendar.days.map(date => {
          const classes = calendar.classes.filter(item => item.date === date)
          return <section key={date} className="staff-agenda-day" aria-labelledby={'agenda-' + date}>
            <h2 id={'agenda-' + date}><time dateTime={date}>{dayLabel.format(asDate(date))}</time></h2>
            {classes.map(item => <button key={item.key} type="button" className="card staff-agenda-class"
              data-occupancy={item.reservations.length === 0 ? 'empty' : isClassFull(item) ? 'full' : undefined}
              onClick={() => openClass(item)}>
              <strong>{item.name}</strong>
              <span>{classHours(item)}</span>
              <ReservationCount item={item} />
            </button>)}
          </section>
        })}
      </div>
    </>}
    <dialog ref={dialog} aria-labelledby="class-bookings-title" onCancel={event => { if (removing) event.preventDefault() }}>
      <h2 id="class-bookings-title" ref={dialogTitle} tabIndex={-1}>{t('Reservas de la clase')}</h2>
      {selected && <>
        <p><strong>{selected.name}</strong> · {fullDate.format(asDate(selected.date))} · {classHours(selected)}</p>
        <p><ReservationCount item={selected} /></p>
        {selected.reservations.length ? <ul className="staff-agenda-reservations">
          {selected.reservations.map(item => {
            const name = item.name ?? t('Socio sin vínculo vigente')
            return <li key={item._id}>
              <div><strong>{name}</strong>
                {item.email && item.email !== name && <div className="muted">{item.email}</div>}
              </div>
              <button type="button" className="secondary" disabled={Boolean(pending)}
                aria-label={t('Eliminar reserva') + ' · ' + name} onClick={() => { setCancelError(''); setPending(item) }}>
                <span aria-hidden="true">×</span>
              </button>
            </li>
          })}
        </ul> : <p>{t('Todavía no hay reservas para esta clase.')}</p>}
      </>}
      {pending && <div className="staff-agenda-confirm">
        <p><strong>{t('¿Querés eliminar esta reserva?')}</strong> {pending.name}</p>
        {cancelError && <p role="alert" className="error">{t(cancelError)}</p>}
        <div className="actions">
          <button type="button" className="secondary" disabled={removing} onClick={() => {
            setPending(null)
            dialogTitle.current.focus()
          }}>{t('Cancelar')}</button>
          <button type="button" ref={confirmButton} disabled={removing} onClick={removeReservation}>
            {t('Eliminar reserva')}
          </button>
        </div>
      </div>}
      <div className="actions">
        <button type="button" className="secondary" disabled={removing} onClick={() => dialog.current.close()}>{t('Cerrar')}</button>
      </div>
    </dialog>
  </section>
}
