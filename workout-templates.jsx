import { LoadingSkeleton } from './loading-skeleton.jsx'
import LoadingStatus from './loading-status.jsx'
import { PageTitle } from './brand-mark.jsx'
import { showFieldError, ValidatedForm } from './form-validation.jsx'
import { useLanguage } from './language.jsx'
import { useEffect, useRef, useState } from 'react'
import { useToast } from './toast.jsx'
import Workout from './workout.jsx'
import { gymUrl } from './center-routes.js'

function DeleteTemplateDialog({ template, onCancel, onDelete }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { dialog.current.showModal() }, [])

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onDelete()
    } catch (error) {
      setError(error.message)
      setBusy(false)
    }
  }

  return <dialog ref={dialog} aria-labelledby="delete-template-title" onCancel={event => {
    event.preventDefault()
    if (!busy) onCancel()
  }}>
    <h2 id="delete-template-title">{t("Borrar plantilla")}</h2>
    <p><strong>{template.name}</strong></p>
    <p>{t("Las rutinas ya asignadas a socios se conservan.")}</p>
    {error && <p role="alert">{t(error)}</p>}
    <ValidatedForm onSubmit={submit}>
      <div className="actions">
        <button type="button" className="secondary" disabled={busy} onClick={onCancel} autoFocus>{t("Cancelar")}</button>
        <button disabled={busy}>{busy ? <LoadingStatus inline>{t("Borrando…")}</LoadingStatus> : t("Borrar plantilla")}</button>
      </div>
    </ValidatedForm>
  </dialog>
}

export default function WorkoutTemplates({ gym, api }) {
  const { t } = useLanguage()
  const showToast = useToast()
  const [templates, setTemplates] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [error, setError] = useState('')
  const gymId = gym._id
  useEffect(() => {
    if (selected) return
    let active = true
    setLoading(true)
    setError('')
    api('workout-templates/' + gymId).then(data => { if (active) setTemplates(data.templates) })
      .catch(error => { if (active) setError(error.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [api, gymId, selected])

  async function deleteTemplate() {
    const templateId = pendingDelete._id
    await api('workout-templates/delete', { gymId, templateId })
    setTemplates(items => items.filter(item => item._id !== templateId))
    setPendingDelete(null)
    showToast("Plantilla borrada.")
  }

  return <section>
    {selected
      ? <button type="button" className="nav-link customer-back" onClick={() => setSelected(null)}>{t("← Volver a plantillas")}</button>
      : <a className="nav-link customer-back" href={gymUrl(gymId)}>{t("← Volver al panel")}</a>}
    <div className="heading"><PageTitle gym={gym} eyebrow={gym.name}>{t("Plantillas de rutinas")}</PageTitle></div>
    {selected ? <Workout key={selected._id} gymId={gymId} template={selected} staff api={api} /> :
      <div className="workout-template-library">
        {templates?.length > 0 && <div className="actions">
          <a className="plan-contact-link" href={gymUrl(gymId) + '/plantillas/nueva'}>{t("Crear plantilla")}</a>
        </div>}
        {error && <p role="alert">{t(error)}</p>}
        {loading && <LoadingSkeleton label={t("Cargando plantillas…")} />}
        {templates?.length ? <ul className="clients">
          {templates.map(item => <li className="card client-row" key={item._id}>
            <div><strong>{item.name}</strong><p className="muted">{item.weeks} {item.weeks === 1 ? t('semana') : t('semanas')}
              {!item.ready && t(" · Sin ejercicios")}</p></div>
            <div className="actions">
              <button type="button" className="secondary" onClick={() => setSelected(item)}
                aria-label={t("Editar plantilla ") + item.name}>{t("Editar")}</button>
              <button type="button" className="secondary" onClick={() => setPendingDelete(item)}
                aria-label={t("Borrar plantilla") + ': ' + item.name}>{t("Borrar")}</button>
            </div>
          </li>)}
        </ul> : templates && !loading && <div className="card empty-templates">
          <h2>{t("Creá tu primera plantilla")}</h2>
          <p className="muted">{t("Elegí un nombre y agregá los ejercicios de la rutina. Después vas a poder asignarla a tus socios.")}</p>
          <a className="plan-contact-link" href={gymUrl(gymId) + '/plantillas/nueva'}>{t("Crear plantilla")}</a>
        </div>}
      </div>}
    {pendingDelete && <DeleteTemplateDialog template={pendingDelete} onCancel={() => setPendingDelete(null)} onDelete={deleteTemplate} />}
  </section>
}

export function NewWorkoutTemplate({ gym, api }) {
  const { t } = useLanguage()
  const [template, setTemplate] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const gymId = gym._id

  async function create(event) {
    event.preventDefault()
    const form = event.currentTarget
    const name = new FormData(event.currentTarget).get('name')
    setBusy(true)
    setError('')
    try {
      setTemplate(await api('workout-templates', { gymId, name }))
    } catch (error) {
      if (!showFieldError(form, error, t)) setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <section>
    <a className="nav-link customer-back" href={gymUrl(gymId) + '/plantillas'}>{t("← Volver a plantillas")}</a>
    <div className="heading"><PageTitle gym={gym} eyebrow={gym.name}>{t("Crear plantilla")}</PageTitle></div>
    {template
      ? <Workout gymId={gymId} template={template} staff api={api} />
      : <TemplateNameForm create={create} busy={busy} error={error} />}
  </section>
}


export function TemplateNameForm({ create, busy, error }) {
  const { t } = useLanguage()
  return <ValidatedForm className="card workout-template-form" onSubmit={create}>
        <label>{t("Nombre de la plantilla")}<input name="name" required maxLength={120} /></label>
        {error && <p role="alert">{t(error)}</p>}
        <button disabled={busy}>{busy ? <LoadingStatus inline>{t("Creando…")}</LoadingStatus> : t("Continuar")}</button>
      </ValidatedForm>
}
