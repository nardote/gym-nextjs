import { useLanguage } from './language.jsx'
import { useEffect, useRef, useState } from 'react'

const daysInView = 365
const dayInMs = 86_400_000
const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export default function WorkoutActivity({
  today, from, activity = [], embedded = false, kind = 'completed'
}) {
  const { t, locale } = useLanguage()
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })
  const scroll = useRef(null)
  const [selected, setSelected] = useState(null)
  useEffect(() => { scroll.current.scrollLeft = scroll.current.scrollWidth }, [today, from])
  const counts = new Map(activity.map(({ date, count }) => [date, count]))
  const end = Date.parse(today + 'T00:00:00Z')
  const start = from ? Date.parse(from + 'T00:00:00Z') : end - (daysInView - 1) * dayInMs
  const dayCount = Math.round((end - start) / dayInMs) + 1
  const singular = kind === 'started' ? t("rutina iniciada") : t("rutina completada")
  const plural = kind === 'started' ? t("rutinas iniciadas") : t("rutinas completadas")
  const offset = (new Date(start).getUTCDay() + 6) % 7
  const weeks = Array.from({ length: Math.ceil((offset + dayCount) / 7) }, (_, week) => {
    const dates = weekdays.map((_, day) => {
      const index = week * 7 + day - offset
      return index >= 0 && index < dayCount ? new Date(start + index * dayInMs) : null
    })
    const monthStart = dates.find(date => date?.getUTCDate() === 1)
    return { dates, label: monthStart ? monthFormat.format(monthStart) : '' }
  })

  return <section className={embedded ? 'workout-activity' : 'card workout-activity'} aria-label={t("Actividad de entrenamiento")}>
    {!embedded && <h2>{t("Actividad de entrenamiento")}</h2>}
    <p className="muted">{activity.length === 1 ? t("1 día con ") + singular : activity.length + t(" días con ") + plural}
      {from ? t(" en el período seleccionado.") : t(" en los últimos 365 días.")}</p>
    <div ref={scroll} className="workout-activity-scroll" role="region" aria-label={t("Calendario de actividad por semana")} tabIndex={0}>
      <div className="workout-activity-calendar">
        <div className="workout-activity-week workout-activity-labels" aria-hidden="true">
          <span />
          {weekdays.map((day, index) => <span key={day}>{index % 2 === 0 ? t(day) : ''}</span>)}
        </div>
        {weeks.map(({ dates, label }, week) => <div className="workout-activity-week" key={week}>
          <span className="workout-activity-month" aria-hidden="true">{label}</span>
          {dates.map((date, day) => {
            if (!date) return <span key={day} aria-hidden="true" />
            const count = counts.get(date.toISOString().slice(0, 10)) ?? 0
            const description = dayFormat.format(date) + ' · ' + count + ' ' + (count === 1 ? singular : plural)
            return count
              ? <button key={day} type="button" className="workout-activity-cell" data-level={Math.min(count, 3)}
                  aria-label={description} title={description} onClick={() => setSelected(description)} />
              : <span key={day} className="workout-activity-cell" title={description} aria-hidden="true" />
          })}
        </div>)}
      </div>
    </div>
    <div className="workout-activity-footer">
      <p role="status">{selected ?? (activity.length ? t("Elegí un día marcado para ver el detalle.")
        : embedded ? t("No hay rutinas registradas con estos filtros.") : t("Todavía no completaste rutinas en este centro de entrenamiento."))}</p>
      <div className="workout-activity-legend" aria-label={t("Intensidad de actividad, de menos a más")}>
        {t("Menos") + ' '} <span className="workout-activity-cell" aria-hidden="true" />
        {[1, 2, 3].map(level => <span key={level} className="workout-activity-cell" data-level={level} aria-hidden="true" />)} {' ' + t("Más")}
      </div>
    </div>
  </section>
}
