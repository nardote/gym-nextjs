import { MemberHeading } from './member-heading.jsx'
import { useCallback, useEffect, useRef, useMemo, useState } from 'react'
import { useLanguage } from './language.jsx'
import { evaluateRisk, exposedFees, loadSummary, readLocal } from './retention.js'
import styles from './retention.module.css'

const labels = ['Sin datos suficientes', 'Bajo', 'Moderado', 'Alto', 'Crítico']

function useRetention({ userId, gymId, date, api }) {
  const started = useRef(false)
  const [data, setData] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const key = userId + ':' + gymId
  const path = 'gyms/' + gymId + '/retention/'

  const load = useCallback(async force => {
    setBusy(true)
    setError('')
    try {
      setData(await loadSummary(key, date, () => api(path + 'summary'), force))
    } catch (err) {
      setData(null)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }, [api, date, key, path])

  useEffect(() => {
    if (started.current) return
    started.current = true
    load(false)
  }, [load])

  async function contact(id) {
    setBusy(true)
    setError('')
    try {
      const { contactedAt } = await api(path + id + '/contact', {})
      const updated = { ...data, members: data.members.map(m => m.memberId === id ? { ...m, contactedAt } : m) }
      setData(updated)
      await readLocal(key, updated).catch(() => {})
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return { data, busy, error, load, contact }
}

function ContactActions({ client, reviewPlan, busy, contact }) {
  const { t } = useLanguage()
  const message = t('¡Hola') + ' ' + client.name.split(' ')[0] + '! ' + t(reviewPlan
    ? '¿Cómo venís con la rutina? Podemos revisarla juntos.'
    : '¿Cómo venís con los entrenamientos? ¿Te podemos ayudar con los horarios?')
  return <>
    {client.hasPhone && <a href={'https://wa.me/?text=' + encodeURIComponent(message)} target="_blank" rel="noreferrer">{t('Elegir contacto en WhatsApp')}</a>}
    <button className="secondary" disabled={busy} onClick={() => contact(client._id)}>{t('Registrar contacto')}</button>
  </>
}

export function RetentionAlert({ client, ...props }) {
  const { t, locale } = useLanguage()
  const { data, busy, error, contact, load } = useRetention(props)
  if (!data) return error ? <div role="status" className={styles.bar}>
    {t('No se pudo consultar el riesgo de abandono.')}
    <button className="secondary" disabled={busy} onClick={() => load(true)}>{t('Reintentar')}</button>
  </div> : null
  const summary = data.members.find(member => member.memberId === client._id)
  if (!summary) return null
  const { level, score, reasons, reviewPlan } = evaluateRisk(client, summary, data.date)
  if (level < 3) return null
  return <aside className={styles.alert} data-level={level}>
    <div role="alert">
      <strong>{t(level === 4 ? 'Riesgo crítico de abandono' : 'Riesgo alto de abandono')} · {score}/100</strong>
      <p>{reasons.map(reason => t(reason)).join(' · ')}</p>
    </div>
    <div className={styles.bar}>
      <ContactActions client={client} reviewPlan={reviewPlan} busy={busy} contact={contact} />
    </div>
    {summary.contactedAt && <small role="status">{t('Último contacto')} · {new Date(summary.contactedAt)
      .toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}</small>}
    {error && <p role="alert">{error}</p>}
  </aside>
}

export default function Retention({ userId, gymId, clients, date, api, clientUrl, formatAmount }) {
  const { t, locale } = useLanguage()
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(10)
  const { data, busy, error, load, contact } = useRetention({ userId, gymId, date, api })
  const rows = useMemo(() => {
    if (!data) return []
    const summaries = new Map(data.members.map(m => [m.memberId, m]))
    return clients.map(client => {
      const summary = summaries.get(client._id)
      return { client, contactedAt: summary?.contactedAt, ...evaluateRisk(client, summary, data.date) }
    }).sort((a,b) => (b.score ?? -1) - (a.score ?? -1))
  }, [clients, data])
  const fees = useMemo(() => exposedFees(rows, data?.date), [rows, data])
  const counts = labels.map(() => 0)
  for (const row of rows) counts[row.level]++
  const peak = Math.max(1, ...counts)
  const visible = filter === 'all' ? rows : rows.filter(row => row.level === filter)
  const format = value => new Date(value).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })
  return <div className={styles.panel}>
    <div className={styles.bar}>
      <div><strong>Gimancio Rescate</strong><div>{t('Riesgo de abandono')}</div></div>
      <div className={styles.bar}>
        <small>{data && t('Actualizado') + ' · ' + format(data.savedAt)}</small>
        <button disabled={busy} onClick={() => load(true)}>{t(busy ? 'Procesando…' : 'Actualizar')}</button>
      </div>
    </div>
      {error && <p role="alert">{error}</p>}
      {data && <>
        {fees.length > 0 && <p>{t('Cuotas vigentes con riesgo alto o crítico')} · <strong>
          {fees.map(payment => formatAmount(payment, locale, t)).join(' + ')}</strong></p>}
        <p>{t('Estimación según ingresos y rutinas registrados. La falta de registros no confirma inasistencia.')}</p>
        <figure className={styles.chart}>
          <figcaption className={styles.bar}>
            <strong>{t('Socios por nivel de riesgo')}</strong>
            <button className="secondary" aria-pressed={filter === 'all'}
              onClick={() => { setFilter('all'); setLimit(10) }}>{t('Todos')} · {rows.length}</button>
          </figcaption>
          {[4,3,2,1,0].map(level => <button key={level} className={styles.band}
            data-level={level} aria-pressed={filter === level}
            onClick={() => { setFilter(filter === level ? 'all' : level); setLimit(10) }}>
            <span>{t(labels[level])}</span>
            <span className={styles.track} aria-hidden="true">
              <span style={{ width: counts[level] / peak * 100 + '%' }} />
            </span>
            <strong>{counts[level]}</strong>
          </button>)}
          <small>{t('Seleccioná una barra para filtrar la lista.')}</small>
        </figure>
        {!visible.length && <p>{t('No hay socios para mostrar.')}</p>}
        <ul className="clients client-list">
        {visible.slice(0,limit).map(({ client, score, reasons, level, reviewPlan, contactedAt, recent, previous, idle }) => {
          const url = clientUrl(gymId, client._id)
          return <li className={`card client-row ${styles.row}`} key={client._id}>
            <MemberHeading client={client} gymId={gymId} href={url} />
            <div className={styles.actions}>
              <a href={url + '/plan'}>{t('Revisar rutina')}</a>
              <ContactActions client={client} reviewPlan={reviewPlan} busy={busy} contact={contact} />
            </div>
            <span className="badge" data-level={level}>{t(labels[level])}{score !== null && ' · ' + score + '/100'}</span>
            {(score !== null || contactedAt) && <div className={styles.details}>
            {score !== null && <small>{t('Días con actividad por quincena')} · {previous} → {recent} · {t('Días desde la última actividad')} · {idle}</small>}
            {reasons.length > 0 && <p>{reasons.map(reason => t(reason)).join(' · ')}</p>}
            {contactedAt && <small>{t('Último contacto')} · {format(contactedAt)}</small>}
            </div>}
          </li>
        })}
        </ul>
        {visible.length > limit && <button onClick={() => setLimit(limit + 10)}>{t('Ver más')}</button>}
      </>}
  </div>
}
