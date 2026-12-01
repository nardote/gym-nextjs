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

function ActivityHeatmap({ activity, kind, from, to }) {
  const { t } = useLanguage()
  const [weekday, setWeekday] = useState('')
  const [selected, setSelected] = useState('')
  const days = weekday === '' ? weekdays.map((_, index) => index + 1) : [Number(weekday)]
  const visible = activity.filter(item => days.includes(item.weekday))
  const peak = visible.reduce((best, item) => item.count > (best?.count ?? 0) ? item : best, null)
  const counts = new Map(visible.map(({ weekday, hour, count }) => [weekday + ':' + hour, count]))
  const total = visible.reduce((sum, item) => sum + item.count, 0)
  const noun = kind === 'payments' ? ['pago', 'pagos'] : kind === 'check-ins' ? ['ingreso', 'ingresos'] : ['rutina', 'rutinas']
  const activityLabel = {
    started: [t("rutina iniciada"), t("rutinas iniciadas")],
    completed: [t("rutina completada"), t("rutinas completadas")],
    'check-ins': [t("ingreso al gimnasio"), t("ingresos al gimnasio")],
    payments: [t("pago registrado"), t("pagos registrados")]
  }[kind][total === 1 ? 0 : 1]
  return <>
    <label className="stats-weekday">{t("Día de la semana")}
      <select value={weekday} onChange={event => { setWeekday(event.target.value); setSelected('') }}>
        <option value="">{t("Todos los días")}</option>
        {weekdays.map((day, index) => <option key={day} value={index + 1}>{t(day)}</option>)}
      </select>
    </label>
    <p className="muted">{total} {activityLabel} · {dateLabel(from)} {' ' + t("al") + ' '} {dateLabel(to)} {' ' + t("· Hora de Buenos Aires")}</p>
    {kind === 'payments' && <p className="muted">{t("La grilla incluye los pagos que tienen una hora de registro.")}</p>}
    {peak && <p>{t("Franja con más actividad:") + ' '} <strong>{t(weekdays[peak.weekday - 1])} {' ' + t("a las") + ' '} {hourLabel(peak.hour)}</strong> ({peak.count})</p>}
    <div className="stats-scroll" role="region" aria-label={t("Actividad por día y hora")} tabIndex={0}>
      <table className="stats-heatmap">
        <thead><tr><th scope="col">{t("Día")}</th>{hours.map(hour => <th scope="col" key={hour} title={hourLabel(hour)}>{hour}</th>)}</tr></thead>
        <tbody>{days.map(day => <tr key={day}>
          <th scope="row">{t(weekdays[day - 1])}</th>
          {hours.map(hour => {
            const count = counts.get(day + ':' + hour) ?? 0
            const detail = t(weekdays[day - 1]) + ' · ' + hourLabel(hour) + ' · ' + count + ' ' + t(noun[count === 1 ? 0 : 1])
            return <td key={hour} data-level={count ? Math.ceil(count / peak.count * 4) : 0} title={detail}>
              {count ? <button type="button" aria-label={detail} onClick={() => setSelected(detail)}>{count}</button> : <span>0</span>}
            </td>
          })}
        </tr>)}</tbody>
      </table>
    </div>
    <p className="muted" role="status">{selected || (total ? t("El color más intenso indica más actividad.") : t("No hay actividad registrada con estos filtros."))}</p>
  </>
}

export default function GymStatistics({ gymId, api }) {
  const { t, locale } = useLanguage()
  const [report, setReport] = useState(null)
  const [filters, setFilters] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const endpoint = 'gyms/' + gymId + '/statistics'
  useEffect(() => {
    let active = true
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
    setBusy(true)
    setError('')
    try {
      setReport(await api(endpoint + '?' + new URLSearchParams(filters)))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  const field = name => ({ value: filters[name], onChange: event => setFilters({ ...filters, [name]: event.target.value }) })
  if (!report) return <p role={error ? 'alert' : 'status'}>{error ? t(error) : t("Cargando estadísticas…")}</p>
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const monthName = value => monthFormat.format(new Date(value + '-01T00:00:00Z'))
  const expirations = report.expirations.reduce((sum, row) => sum + row.count, 0)
  return <div className="gym-statistics">
    {error && <p role="alert">{t(error)}</p>}
    <section className="card" aria-labelledby="statistics-revenue">
      <h2 id="statistics-revenue">{t("Recaudación mensual")}</h2>
      <p className="muted">{t("Últimos 12 meses, por mes de cobro y moneda.")}</p>
      <table className="stats-table"><thead><tr><th scope="col">{t("Mes")}</th><th scope="col">{t("Recaudación")}</th></tr></thead>
          <tbody>{[...report.months].reverse().map(row => <tr key={row.month}>
            <th scope="row">{monthName(row.month)}</th>
            <td>{row.totals.length ? row.totals.map(total => money(total.amount_minor, total.currency, locale)).join(' · ') : money(0, report.currency, locale)}</td>
          </tr>)}</tbody>
        </table>
    </section>
    <section className="card" aria-labelledby="statistics-activity">
      <h2 id="statistics-activity">{t("Actividad por día y hora")}</h2>
      <form className="stats-filters" onSubmit={submit}>
        <label>{t("Desde")}<input type="date" {...field('from')} max={filters.to} required /></label>
        <label>{t("Hasta")}<input type="date" {...field('to')} min={filters.from} required /></label>
        <label>{t("Tipo de actividad")}<select {...field('kind')}>
          <option value="completed">{t("Rutinas completadas")}</option><option value="started">{t("Rutinas iniciadas")}</option>
          <option value="check-ins">{t("Ingresos al gimnasio")}</option>
          <option value="payments">{t("Pagos registrados")}</option>
        </select></label>
        <button disabled={busy}>{t("Aplicar filtros")}</button>
      </form>
      <ActivityHeatmap key={[report.from, report.to, report.kind].join(':')} {...report} />
    </section>
    <section className="card" aria-labelledby="statistics-members">
      <h2 id="statistics-members">{t("Ingresos nuevos y vencimientos")}</h2>
      <form className="stats-filters" onSubmit={submit}>
        <label>{t("Mes del resumen")}<input type="month" {...field('month')} required /></label>
        <button disabled={busy}>{t("Aplicar mes")}</button>
      </form>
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
    </section>
  </div>
}
