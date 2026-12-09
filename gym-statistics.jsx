import { LoadingSkeleton } from './loading-skeleton.jsx'
import { showFieldError, ValidatedForm } from './form-validation.jsx'
import { useLanguage } from './language.jsx'
import { useEffect, useState } from 'react'

const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const hours = Array.from({ length: 24 }, (_, hour) => hour)
const dateLabel = value => value.split('-').reverse().join('/')
const hourLabel = hour => String(hour).padStart(2, '0') + ':00'

function money(amount, currency, locale) {
  const format = new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'code' })
  return format.format(amount / 10 ** format.resolvedOptions().maximumFractionDigits)
}

function DailyActivityBars({ dailyActivity, from, to, noun, slot, onSlot, series, label = 'Actividad por fecha' }) {
  const { t, locale } = useLanguage()
  const counts = new Map((dailyActivity ?? []).map(({ date, count }) => [date, count]))
  const days = []
  for (const day = new Date(from + 'T00:00:00Z'); day.toISOString().slice(0, 10) <= to; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10)
    days.push({ date, count: counts.get(date) ?? 0 })
  }
  const peak = Math.max(0, ...days.map(day => day.count))
  const shortDate = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', timeZone: 'UTC' })
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })
  if (!days.length) return null

  return <div className="stats-chart-container" role="region" aria-label={t(label)} tabIndex={0}>
    <div className="stats-bar-chart" data-dense={days.length > 14}>
      {days.map(({ date, count }, index) => {
        const day = new Date(date + 'T00:00:00Z')
        const height = peak ? count / peak * 100 : 0
        const detail = fullDate.format(day) + ' · ' + count + ' ' + t(noun[count === 1 ? 0 : 1])
        let baseline = 100
        const segments = series?.flatMap(({ _id, counts, color }) => {
          const amount = counts[date] ?? 0
          if (!amount) return []
          const size = amount / peak * 100
          baseline -= size
          return <rect key={_id} x="3" y={baseline} width="18" height={size} style={{ fill: color }} />
        })
        const bar = <>
          <span className="stats-bar-count">{count || null}</span>
          <svg viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true">
            {segments ?? <rect x="3" y={100 - height} width="18" height={height} />}
          </svg>
          <span className="stats-bar-date">{shortDate.format(day)}</span>
        </>
        return <button key={date} type="button" className="stats-bar" title={detail} aria-label={detail}
          data-label-wide={index % Math.ceil(days.length / 16) === 0}
          data-label-medium={index % Math.ceil(days.length / 9) === 0}
          data-label-small={index % Math.ceil(days.length / 5) === 0}
          aria-pressed={slot?.date === date} onClick={() => onSlot({ date, detail })}>{bar}</button>
      })}
    </div>
  </div>
}

const reservationColors = ['#246b9c', '#aa3857', '#258163', '#ad5d15', '#784ba1', '#48612b', '#866432', '#4356a0']

function ReservationChart({ reservations, from, to }) {
  const { t } = useLanguage()
  const [activityId, setActivityId] = useState('')
  const [slot, setSlot] = useState(null)
  const series = reservations.map((item, index) => ({
    ...item, color: reservationColors[index % reservationColors.length]
  })).filter(item => !activityId || item._id === activityId)
  const totals = new Map()
  for (const item of series) {
    for (const [date, count] of Object.entries(item.counts)) {
      totals.set(date, (totals.get(date) ?? 0) + count)
    }
  }
  const dailyActivity = [...totals].map(([date, count]) => ({ date, count }))
  const title = "Reservas por día y actividad"

  return <section className="card" aria-labelledby="statistics-reservations">
    <h2 id="statistics-reservations">{t(title)}</h2>
    <p className="muted">{dateLabel(from)} {t("al")} {dateLabel(to)} · {t("Por fecha de la clase")}</p>
    <label className="stats-weekday">{t("Actividad")}
      <select value={activityId} onChange={event => { setActivityId(event.target.value); setSlot(null) }}>
        <option value="">{t("Todas las actividades")}</option>
        {reservations.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
      </select>
    </label>
    <ul className="reservation-chart-legend">
      {series.map(item => <li key={item._id}>
        <span aria-hidden="true" style={{ backgroundColor: item.color }} />{item.name}
      </li>)}
    </ul>
    {dailyActivity.length > 0
      ? <DailyActivityBars dailyActivity={dailyActivity} series={series} from={from} to={to}
          noun={['reserva', 'reservas']} slot={slot} label={title}
          onSlot={value => setSlot(slot?.date === value.date ? null : value)} />
      : <p role="status">{t("No hay reservas para este período.")}</p>}
    {slot && <div aria-live="polite" className="reservation-chart-detail">
      <p>{slot.detail}</p>
      <ul>{series.filter(item => item.counts[slot.date]).map(item => <li key={item._id}>
        {item.name} · {item.counts[slot.date]}
      </li>)}</ul>
    </div>}
  </section>
}

function ActivityChart({ activity, dailyActivity, kind, from, to, weekday, onWeekday, slot, onSlot, filterLog }) {
  const { t } = useLanguage()
  const days = weekday === '' ? weekdays.map((_, index) => index + 1) : [Number(weekday)]
  const visible = activity.filter(item => days.includes(item.weekday))
  const peak = visible.reduce((best, item) => item.count > (best?.count ?? 0) ? item : best, null)
  const counts = new Map(visible.map(({ weekday, hour, count }) => [weekday + ':' + hour, count]))
  const total = filterLog
    ? (dailyActivity ?? []).reduce((sum, item) => sum + item.count, 0)
    : visible.reduce((sum, item) => sum + item.count, 0)
  const noun = kind === 'linked' ? ['alta', 'altas'] : kind === 'payments' ? ['pago', 'pagos']
    : kind === 'check-ins' ? ['ingreso', 'ingresos'] : ['rutina', 'rutinas']
  const activityLabel = {
    started: [t("rutina iniciada"), t("rutinas iniciadas")],
    completed: [t("rutina completada"), t("rutinas completadas")],
    'check-ins': [t("ingreso al centro de entrenamiento"), t("ingresos al centro de entrenamiento")],
    payments: [t("pago registrado"), t("pagos registrados")],
    linked: [t("socio vinculado"), t("socios vinculados")]
  }[kind][total === 1 ? 0 : 1]
  return <>
    {!filterLog && <label className="stats-weekday">{t("Día de la semana")}
      <select value={weekday} onChange={event => onWeekday(event.target.value)}>
        <option value="">{t("Todos los días")}</option>
        {weekdays.map((day, index) => <option key={day} value={index + 1}>{t(day)}</option>)}
      </select>
    </label>}
    <p className="muted">{total} {activityLabel} · {dateLabel(from)} {' ' + t("al") + ' '} {dateLabel(to)} {' ' + t("· Hora de Buenos Aires")}</p>
    {!filterLog && kind === 'payments' && <p className="muted">{t("El gráfico incluye los pagos que tienen una hora de registro.")}</p>}
    {!filterLog && peak && <p>{t("Franja con más actividad:") + ' '} <strong>{t(weekdays[peak.weekday - 1])} {' ' + t("a las") + ' '} {hourLabel(peak.hour)}</strong> ({peak.count})</p>}
    {filterLog ? <DailyActivityBars dailyActivity={dailyActivity} from={from} to={to}
      noun={noun} slot={slot} onSlot={onSlot} /> : <div className="stats-scroll" role="region" aria-label={t("Actividad por día y hora")} tabIndex={0}>
      <table className="stats-heatmap">
        <thead><tr><th scope="col">{t("Día")}</th>{hours.map(hour => <th scope="col" key={hour} title={hourLabel(hour)}>{hour}</th>)}</tr></thead>
        <tbody>{days.map(day => <tr key={day}>
          <th scope="row">{t(weekdays[day - 1])}</th>
          {hours.map(hour => {
            const count = counts.get(day + ':' + hour) ?? 0
            const detail = t(weekdays[day - 1]) + ' · ' + hourLabel(hour) + ' · ' + count + ' ' + t(noun[count === 1 ? 0 : 1])
            return <td key={hour} data-level={count ? Math.ceil(count / peak.count * 4) : 0} title={detail}>
              {count ? <button type="button" aria-label={detail} onClick={() => onSlot({ weekday: day, hour, detail })}>{count}</button> : <span>0</span>}
            </td>
          })}
        </tr>)}</tbody>
      </table>
    </div>}
    <p className="muted" role="status">{slot?.detail || (total ? t(filterLog ? "Tocá una barra para filtrar el registro." : "El color más intenso indica más actividad.") : t("No hay actividad registrada con estos filtros."))}</p>
  </>
}

export default function GymStatistics({ gymId, api, renderActivityLog }) {
  const { t, locale } = useLanguage()
  const [report, setReport] = useState(null)
  const [filters, setFilters] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [weekday, setWeekday] = useState('')
  const [slot, setSlot] = useState(null)
  const endpoint = 'gyms/' + gymId + '/statistics'
  useEffect(() => {
    let active = true
    setBusy(true)
    setError('')
    api(endpoint).then(data => {
      if (!active) return
      setReport(data)
      setFilters({ month: data.month, from: data.from, to: data.to, kind: data.kind })
    }).catch(error => { if (active) setError(error.message) })
      .finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [endpoint, api])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setError('')
    try {
      setReport(await api(endpoint + '?' + new URLSearchParams(filters)))
      setWeekday('')
      setSlot(null)
    } catch (error) {
      if (!showFieldError(form, error, t)) setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  const field = name => ({ name, value: filters[name], onChange: event => setFilters({ ...filters, [name]: event.target.value }) })
  if (!report) return error ? <p role="alert">{t(error)}</p> : <LoadingSkeleton label={t("Cargando estadísticas…")} layout="cards" />
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const monthName = value => monthFormat.format(new Date(value + '-01T00:00:00Z'))
  const expirations = report.expirations.reduce((sum, row) => sum + row.count, 0)
  return <div className="gym-statistics">
    {busy && <LoadingSkeleton label={t("Cargando estadísticas…")} layout="cards" />}
    {error && <p role="alert">{t(error)}</p>}
    {!renderActivityLog && <section className="card" aria-labelledby="statistics-revenue">
      <h2 id="statistics-revenue">{t("Recaudación mensual")}</h2>
      <p className="muted">{t("Últimos 12 meses, por mes de cobro y moneda.")}</p>
      <table className="stats-table"><thead><tr><th scope="col">{t("Mes")}</th><th scope="col">{t("Recaudación")}</th></tr></thead>
          <tbody>{[...report.months].reverse().map(row => <tr key={row.month}>
            <th scope="row">{monthName(row.month)}</th>
            <td>{row.totals.length ? row.totals.map(total => money(total.amount_minor, total.currency, locale)).join(' · ') : money(0, report.currency, locale)}</td>
          </tr>)}</tbody>
        </table>
    </section>}
    <section className="card" aria-labelledby="statistics-activity">
      <h2 id="statistics-activity">{t(renderActivityLog ? "Actividad por fecha" : "Actividad por día y hora")}</h2>
      <ValidatedForm className="stats-filters" onSubmit={submit}>
        <label>{t("Desde")}<input type="date" {...field('from')} max={filters.to} required /></label>
        <label>{t("Hasta")}<input type="date" {...field('to')} min={filters.from} required /></label>
        <label>{t("Tipo de actividad")}<select {...field('kind')}>
          <option value="completed">{t("Rutinas completadas")}</option><option value="started">{t("Rutinas iniciadas")}</option>
          <option value="check-ins">{t("Ingresos al centro de entrenamiento")}</option>
          <option value="payments">{t("Pagos registrados")}</option>
          {renderActivityLog && <option value="linked">{t("Socios vinculados")}</option>}
        </select></label>
        <button disabled={busy}>{t("Aplicar filtros")}</button>
      </ValidatedForm>
      <ActivityChart {...report} weekday={weekday} slot={slot} filterLog={Boolean(renderActivityLog)}
        onWeekday={value => { setWeekday(value); setSlot(null) }}
        onSlot={value => setSlot(renderActivityLog && slot?.date === value.date ? null : value)} />
    </section>
    {!renderActivityLog && report.reservations?.length > 0 &&
      <ReservationChart key={report.from + ':' + report.to} reservations={report.reservations}
        from={report.from} to={report.to} />}
    {renderActivityLog && renderActivityLog({
      from: slot?.date ?? report.from, to: slot?.date ?? report.to, kind: report.kind
    })}
    {!renderActivityLog && <section className="card" aria-labelledby="statistics-members">
      <h2 id="statistics-members">{t("Ingresos nuevos y vencimientos")}</h2>
      <ValidatedForm className="stats-filters" onSubmit={submit}>
        <label>{t("Mes del resumen")}<input type="month" {...field('month')} required /></label>
        <button disabled={busy}>{t("Aplicar mes")}</button>
      </ValidatedForm>
      <p className="muted">{monthName(report.month)}</p>
      <dl className="member-counts">
        <div><dt>{t("Altas registradas")}</dt><dd>{report.newMembers}</dd></div>
        <div><dt>{t("Coberturas que vencen")}</dt><dd>{expirations}</dd></div>
      </dl>
      {report.expirations.length > 0 && <details>
        <summary>{t("Ver vencimientos por fecha")}</summary>
        <table className="stats-table"><thead><tr><th scope="col">{t("Fecha")}</th><th scope="col">{t("Coberturas")}</th></tr></thead>
          <tbody>{report.expirations.map(row => <tr key={row.date}>
            <th scope="row">{dateLabel(row.date)}</th><td>{row.count}</td>
          </tr>)}</tbody>
        </table>
      </details>}
    </section>}
  </div>
}
