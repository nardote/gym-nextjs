'use client'

import { useId, useState } from 'react'
import { useLanguage } from './language.jsx'
import { MAX_IMPORT_EMAILS, readMemberImport, submitMemberImport } from './member-import.js'

const statuses = {
  linked: 'Vinculado',
  already_linked: 'Ya estaba vinculado',
  failed: 'No se pudo vincular'
}

export default function MemberImport({ gymId, panelUrl, plansUrl, api, linkedEmails }) {
  const { t } = useLanguage()
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [finished, setFinished] = useState(false)
  const [confirmedEmails, setConfirmedEmails] = useState([])
  const [capacity, setCapacity] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const formatTitle = useId()
  const uploadTitle = useId()
  const previewTitle = useId()
  const help = useId()

  const knownLinked = new Set([...linkedEmails, ...confirmedEmails].map(email => email?.toLowerCase()))
  const candidates = preview?.members.filter(({ email }) => !knownLinked.has(email)) ?? []
  const linked = new Set([...knownLinked, ...(capacity?.alreadyLinked ?? [])])
  const pending = preview?.members.filter(({ email }) => !linked.has(email)) ?? []
  const alreadyLinked = preview?.members.filter(({ email }) => linked.has(email)) ?? []
  const tooMany = candidates.length > MAX_IMPORT_EMAILS
  const insufficientCapacity = capacity && capacity.needed > capacity.available

  async function checkCapacity(members) {
    const response = await api('users/import', { gymId, members, checkCapacity: true })
    if (!Number.isSafeInteger(response?.available) || !Number.isSafeInteger(response?.needed) ||
        !Array.isArray(response.alreadyLinked)) {
      throw new Error('No pudimos comprobar el cupo disponible.')
    }
    setCapacity(response)
    return response
  }

  async function pick(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setPreview(null)
    setCapacity(null)
    setResult(null)
    setFinished(false)
    setBusy('reading')
    try {
      const filePreview = await readMemberImport(file)
      setPreview({ ...filePreview, name: file.name })
      const members = filePreview.members.filter(({ email }) => !knownLinked.has(email))
      if (members.length && members.length <= MAX_IMPORT_EMAILS) {
        setBusy('checking')
        await checkCapacity(members)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  async function confirm() {
    if (busy || !gymId || !pending.length || tooMany || finished || !capacity || insufficientCapacity) return
    setBusy('checking')
    setError('')
    try {
      const latest = await checkCapacity(candidates)
      if (latest.needed > latest.available || latest.needed === 0) return
      const already = new Set(latest.alreadyLinked)
      setBusy('importing')
      const { results, error: importError } = await submitMemberImport(api, gymId, candidates.filter(({ email }) => !already.has(email)))
      setResult(previous => {
        const byEmail = new Map((previous ?? []).map(row => [row.email, row]))
        for (const row of results) byEmail.set(row.email, row)
        return [...byEmail.values()]
      })
      setConfirmedEmails(previous => [...previous, ...results.filter(row => row.status !== 'failed').map(row => row.email)])
      if (importError) {
        setError(importError)
        setCapacity(null)
      } else setFinished(true)
    } catch (err) {
      setCapacity(null)
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  return <>
    <p>{t('Usá esta pantalla para vincular socios a este centro de entrenamiento y guardar el vencimiento de sus membresías.')}</p>
    <section className="card member-import-step" aria-labelledby={formatTitle}>
      <h2 id={formatTitle}>{t('1. Prepará el archivo')}</h2>
      <p>{t('Armá un archivo con dos columnas. Escribí un correo válido y su fecha de vencimiento en cada fila.')}</p>
      <ul>
        <li><code>email</code> · {t('Correo electrónico del socio')}</li>
        <li><code>vencimiento</code> · {t('Fecha en formato DD/MM/AAAA o AAAA-MM-DD, o una celda de fecha en Excel')}</li>
      </ul>
      <p>{t('Ejemplo de archivo TXT o CSV separado por punto y coma')}</p>
      <pre>{'email;vencimiento\nsocio@example.com;31/12/2026'}</pre>
    </section>
    <section className="card member-import-step" aria-labelledby={uploadTitle}>
      <h2 id={uploadTitle}>{t('2. Subí el archivo')}</h2>
      <p id={help}>{t('Elegí un archivo XLSX, CSV o TXT de hasta 2 MB. Podés importar hasta 100 socios válidos por vez.')}</p>
      <p className="member-import-help"><strong>
        {t('Si se te complica mucho este paso, enviá un mail a')}{' '}
        <a href="mailto:info@gimancio.com">info@gimancio.com</a>
        {' '}{t('y vamos a ayudarte. Si ya tenés el archivo de tus socios, podés enviarlo y nosotros lo cargamos.')}
      </strong></p>
      <label>{t('Archivo de socios')}
        <input type="file" accept=".xlsx,.csv,.txt" aria-describedby={help} disabled={Boolean(busy) || !gymId} onChange={pick} />
      </label>
      {busy && <p role="status">{t(busy === 'reading' ? 'Leyendo archivo…' : busy === 'checking' ? 'Comprobando cupo…' : 'Importando socios…')}</p>}
      {error && <p role="alert">{t(error)}</p>}
    </section>
    {preview && !finished && <section className="card member-import-step" aria-labelledby={previewTitle}>
      <h2 id={previewTitle}>{t('3. Revisá y confirmá')}</h2>
      <p><strong>{preview.name}</strong></p>
      <ul>
        <li>{t('Cuentas para vincular')}: {pending.length}</li>
        <li>{t('Ya vinculadas')}: {alreadyLinked.length}</li>
        <li>{t('Duplicados omitidos')}: {preview.duplicates}</li>
        <li>{t('Entradas inválidas omitidas')}: {preview.invalid}</li>
      </ul>
      {tooMany && <p role="alert">{t('Podés importar hasta 100 socios válidos por vez. Dividí el archivo y volvé a intentarlo.')}</p>}
      {pending.length > 0 && !tooMany && <details open>
        <summary>{t('Cuentas para vincular')}</summary>
        <ul>{pending.map(({ email, expiry }) => <li key={email}>{email} — <time dateTime={expiry}>{expiry.split('-').reverse().join('/')}</time></li>)}</ul>
      </details>}
      {(alreadyLinked.length > 0 || preview.omitted.length > 0) && <details open>
        <summary>{t('Filas que se van a omitir')}</summary>
        <ul>
          {alreadyLinked.map(({ email }) => <li key={email}>{email} — {t('Ya estaba vinculado')}</li>)}
          {preview.omitted.map(({ email, reason }, index) => <li key={index}>{email || t('Sin correo')} — {t(reason)}</li>)}
        </ul>
        {preview.duplicates + preview.invalid > preview.omitted.length &&
          <p>{t('Se muestran las primeras 100 filas duplicadas o inválidas.')}</p>}
      </details>}
      {insufficientCapacity && <div className="member-import-capacity" role="alert">
        <p><strong>{t('Tu plan no tiene cupo suficiente')}</strong></p>
        <p>{t('Esta importación requiere {needed}. Tenés {available}.')
          .replace('{needed}', capacity.needed + ' ' + t(capacity.needed === 1 ? 'cupo' : 'cupos'))
          .replace('{available}', capacity.available + ' ' + t(capacity.available === 1 ? 'cupo disponible' : 'cupos disponibles'))}</p>
        <p>{t('Mejorá tu plan para sumar cupos y completar la importación.')}</p>
        <a className="nav-link import-page-link" href={plansUrl}>{t('Ir a mejorar plan')}</a>
      </div>}
      {capacity && !insufficientCapacity && <div className="actions">
        <button type="button" disabled={Boolean(busy) || !pending.length || tooMany || !gymId} onClick={confirm}>
          {t('Proceder')}
        </button>
      </div>}
    </section>}
    {(finished || result?.length > 0) && <section className="card member-import-step">
      <h2>{t('Resultado de la importación')}</h2>
      {finished && <p role="status">{t('La importación terminó. Ya podés volver al panel principal.')}</p>}
      <ul>
        {Object.entries(statuses).map(([status, label]) => <li key={status}>{t(label)}: {(result ?? []).filter(row => row.status === status).length}</li>)}
      </ul>
      {result?.length > 0 && <details open>
        <summary>{t('Ver resultado por correo')}</summary>
        <ul>{result.map(({ email, status, reason }) => <li key={email}>{email}: {t(statuses[status])}{reason ? ` (${t(reason)})` : ''}</li>)}</ul>
      </details>}
      {finished && <a className="nav-link import-page-link" href={panelUrl}>{t('Ir al panel principal')}</a>}
    </section>}
  </>
}
