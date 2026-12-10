import { LoadingSkeleton } from './loading-skeleton.jsx'
import { PageTitle } from './brand-mark.jsx'
import { showFieldError, ValidatedForm } from './form-validation.jsx'
import { useToast } from './toast.jsx'
import { useLanguage } from './language.jsx'
import { flushSync } from 'react-dom'
import { useEffect, useId, useRef, useState } from 'react'
const searchText = value => value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '')
function localizedCatalog(records) {
  return records.flatMap(record => {
    const names = Object.values(record.name ?? {}).filter(value => typeof value === 'string' && value.trim())
    if (!names.length) return []
    return [{
      _id: record._id, name: record.name.es || names[0],
      sourceUrl: record.sourceUrl, imageUrl: record.imageUrl,
      instructions: record.instructions,
      searchName: searchText(names.join(' '))
    }]
  }).sort((first, second) => first.name.localeCompare(second.name, 'es'))
}
const pageSize = 50
const weekDate = date => date.split('-').reverse().join('/')
const workoutDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const exerciseDays = exercise => exercise.days ?? (exercise.day ? [exercise.day] : [])
const blank = { name: '', sets: '', reps: '', weight: '', notes: '', instructions: {}, sourceUrl: '', imageUrl: '' }
const languageNames = { es: 'Español', en: 'Inglés', pt: 'Portugués', it: 'Italiano', fr: 'Francés', de: 'Alemán' }
const instructionTexts = exercise => ({ ...(exercise.notes && { es: exercise.notes }), ...exercise.instructions })
const defaultLanguage = languages => languages.includes('es') ? 'es' : (languages[0] ?? 'es')

function InstructionLanguage({ languages, value, onChange }) {
  const { t } = useLanguage()
  return <label>{t("Idioma de las indicaciones")}<select value={value} onChange={event => onChange(event.target.value)}>
    {languages.map(language => <option key={language} value={language}>{t(languageNames[language] ?? language)}</option>)}
  </select></label>
}

function ExerciseInstructions({ exercise }) {
  const values = instructionTexts(exercise)
  const languages = Object.keys(values).filter(language => typeof values[language] === 'string' && values[language].trim())
  const [language, setLanguage] = useState(null)
  const selected = languages.includes(language) ? language : defaultLanguage(languages)
  if (!languages.length) return null
  return <div className="exercise-instructions">
    {languages.length > 1 && <InstructionLanguage languages={languages} value={selected} onChange={setLanguage} />}
    <p className="muted" lang={selected}>{values[selected]}</p>
  </div>
}

function ExerciseSummary({ exercise }) {
  const { t, locale } = useLanguage()
  const { name, sets, reps, weight, durationSeconds, imageUrl } = exercise
  return <li className="workout-summary">
    {imageUrl && <img src={imageUrl} alt={t("Demostración de ") + name} loading="lazy" referrerPolicy="no-referrer"
      onError={event => { event.currentTarget.hidden = true }} />}
    <div>
      <h3>{name}</h3>
      <p>{sets} {' ' + t("series ·") + ' '} {reps === 'max' ? t("Máximas repeticiones por serie") : reps + t(" repeticiones por serie")} · {weight === 0 ? t("Sin carga adicional") : weight.toLocaleString(locale) + ' kg'}
        {durationSeconds != null && ' · ' + durationSeconds + ' s'}</p>
      <ExerciseInstructions exercise={exercise} />
    </div>
  </li>
}

function ExercisePreview({ name, imageUrl }) {
  const { t } = useLanguage()
  const [unavailable, setUnavailable] = useState(false)
  if (!imageUrl || unavailable) return <p className="muted">{t("Imagen no disponible.")}</p>
  return <img className="exercise-preview" src={imageUrl} alt={t("Demostración de ") + name}
    loading="lazy" referrerPolicy="no-referrer" onError={() => setUnavailable(true)} />
}

function WorkoutDayPicker({ label, days, onChange, disabled, children, name }) {
  const { t } = useLanguage()
  return <fieldset className="workout-days" disabled={disabled}>
    <legend>{label}</legend>
    <div className="workout-day-options" data-error-group>
      {workoutDays.map((name, index) => {
        const day = index + 1
        return <label key={day} className="checkbox-field">
          <input type="checkbox" name={name} checked={days.includes(day)}
            onChange={event => onChange(event.target.checked ? [...days, day] : days.filter(value => value !== day))} />
          {t(name)}
        </label>
      })}
    </div>
    <small className="muted">{t("Si no marcás ningún día, el ejercicio se aplica a todos los días.")}</small>
    {children}
  </fieldset>
}

function ExerciseFields({ exercise, index, total, expanded, onOpen, onChange, onMove, onRemove, nameSearch }) {
  const { t } = useLanguage()
  const panelId = useId()
  const nameHelpId = `${panelId}-name-help`
  const nameInput = useRef(null)
  const [editingName, setEditingName] = useState(false)
  const editNameLabel = t("Editar nombre")
  const maxReps = exercise.reps === 'max'
  const removeLabel = `${t("Quitar ejercicio")} ${index + 1}`
  const values = instructionTexts(exercise)
  const language = defaultLanguage(Object.keys(values))
  const field = name => ({
    name: `exercise-${index}-${name}`,
    value: exercise[name] ?? '',
    onChange: event => onChange(name, event.target.value)
  })
  return <div className="workout-fields" data-exercise-row={exercise.rowId}
    onInvalidCapture={event => {
      if (expanded) return
      const firstInvalid = Array.from(event.target.form.elements).find(control => control.willValidate && !control.validity.valid)
      if (firstInvalid === event.target) flushSync(onOpen)
    }}>
    <div className="workout-exercise-header" hidden={expanded}>
      <button className="secondary workout-exercise-toggle" type="button" aria-expanded={expanded}
        aria-controls={panelId} onClick={onOpen}>
        {exercise.name?.trim() || `${t("Ejercicio")} ${index + 1}`}
      </button>
      <div className="workout-exercise-actions">
        <button className="secondary" type="button" disabled={index === 0} onClick={() => onMove(-1)}
          aria-label={`${t("Subir ejercicio")} ${index + 1}`} title={t("Subir ejercicio")}>↑</button>
        <button className="secondary" type="button" disabled={index === total - 1} onClick={() => onMove(1)}
          aria-label={`${t("Bajar ejercicio")} ${index + 1}`} title={t("Bajar ejercicio")}>↓</button>
      </div>
    </div>
    <div id={panelId} className="workout-exercise-panel" hidden={!expanded}>
      <div className="workout-exercise-name"
        onBlur={event => {
          if (nameSearch.active && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) nameSearch.dismiss()
        }}
        onKeyDown={event => {
          if (event.key !== 'Escape' || !nameSearch.active) return
          event.preventDefault()
          nameInput.current.focus()
          nameSearch.dismiss()
        }}>
        <label>{t("Nombre")}<input {...field('name')} ref={nameInput} maxLength={120}
          required={editingName || !exercise.name?.trim()}
          value={nameSearch.active ? nameSearch.query : exercise.name ?? ''}
          placeholder={editingName ? undefined : exercise.name || t("Buscar por nombre")}
          aria-describedby={editingName ? nameHelpId : undefined}
          aria-controls={nameSearch.active ? nameSearch.id : undefined}
          onFocus={event => { if (!editingName) nameSearch.open(event.currentTarget) }}
          onClick={event => { if (!editingName) nameSearch.open(event.currentTarget) }}
          onChange={event => {
            if (editingName) onChange('name', event.target.value)
            else {
              nameSearch.open(event.currentTarget)
              nameSearch.filter(event.target.value)
            }
          }}
          onKeyDown={event => { if (!editingName && event.key === 'Enter') event.preventDefault() }}
          onBlur={() => setEditingName(false)} /></label>
        <button className="secondary workout-edit-name" type="button" aria-label={editNameLabel} title={editNameLabel}
          onClick={() => {
            flushSync(() => {
              nameSearch.dismiss()
              setEditingName(true)
            })
            nameInput.current.focus()
          }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 5 4 4M4 20l4.5-1L20 7.5a2.8 2.8 0 0 0-4-4L4.5 15Z" />
          </svg>
        </button>
        {editingName && <small id={nameHelpId} className="muted workout-name-help">{t("Podés cambiar el nombre del ejercicio.")}</small>}
        {nameSearch.active && <div id={nameSearch.id} className="catalog-dropdown workout-name-results">{nameSearch.results}</div>}
      </div>
      <WorkoutDayPicker name={`exercise-${index}-days`} label={t("Días de entrenamiento")} days={exerciseDays(exercise)} onChange={days => onChange('days', days)} />
      <div className="workout-numbers">
        <label>{t("Series")}<input {...field('sets')} type="number" min="1" max="100" required /></label>
        <div className="workout-repetitions">
          <label>{t("Repeticiones por serie")}<input {...field('reps')} value={maxReps ? '' : exercise.reps ?? ''}
            type="number" min="1" max="1000" disabled={maxReps} required={!maxReps} /></label>
          <label className="workout-repetitions-option">
            <input type="checkbox" checked={maxReps}
              onChange={event => onChange('reps', event.target.checked ? 'max' : '')} />
            {t("Máximas repeticiones")}
          </label>
        </div>
        <label>{t("Peso (kg)")}<input {...field('weight')} inputMode="decimal" placeholder="0" maxLength={7}
          pattern="[0-9]{1,4}([,.][0-9]{1,2})?" required /></label>
        <label>{t("Tiempo (segundos)")}<input {...field('durationSeconds')} type="number" min="1" max={Number.MAX_SAFE_INTEGER} /></label>
      </div>
      <div className="workout-exercise-instructions">
        <ExercisePreview key={exercise.imageUrl} name={exercise.name} imageUrl={exercise.imageUrl} />
        <label>{t("Indicaciones")}<textarea name={`exercise-${index}-instructions`} value={values[language] ?? ''} lang={language}
          onChange={event => onChange('instructions', { ...exercise.instructions, [language]: event.target.value })}
          maxLength={300} rows={3} /></label>
      </div>
      <button className="secondary workout-remove-exercise" type="button" onClick={onRemove}
        aria-label={removeLabel} title={removeLabel}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" />
        </svg>
      </button>
    </div>
  </div>
}

function GuidedWorkout({ exercises, onFinish }) {
  const { t } = useLanguage()
  const [step, setStep] = useState(0)
  const [finishing, setFinishing] = useState(false)
  const [finishError, setFinishError] = useState('')

  async function advance() {
    if (step + 1 < exercises.length) {
      setStep(step + 1)
      return
    }
    setFinishing(true)
    setFinishError('')
    try {
      await onFinish()
      setStep(step + 1)
    } catch (error) {
      setFinishError(error.message)
    } finally {
      setFinishing(false)
    }
  }
  const exercise = exercises[step]
  const completion = useRef(null)
  useEffect(() => {
    if (!exercise) completion.current?.focus()
  }, [exercise])

  if (!exercise) return <div className="workout-celebration">
    <div className="victory-art" aria-hidden="true">
      <span className="victory-cup">🏆</span>
      <div className="victory-stars">
        {Array.from({ length: 8 }, (_, index) => <span key={index}>★</span>)}
      </div>
    </div>
    <h3 ref={completion} tabIndex={-1}>{t("¡Bien! Completaste el plan del día")}</h3>
  </div>

  return <div className="guided-workout">
    <p className="muted" role="status">{t("Ejercicio") + ' '} {step + 1} {' ' + t("de") + ' '} {exercises.length}</p>
    <ul className="workout-list current-exercise">
      <ExerciseSummary key={exercise.rowId} exercise={exercise} />
    </ul>
    {finishError && <p className="error" role="alert">{t(finishError)}</p>}
    <footer className="guided-workout-footer">
      <div>
        <button type="button" disabled={finishing} onClick={advance}>
          {step + 1 === exercises.length ? t("Finalizar rutina") : t("Continuar")}
        </button>
      </div>
    </footer>
  </div>
}

export default function Workout({ gymId, gym, client, template, staff, guided = false, api, onClose }) {
  const { t, locale } = useLanguage()
  const showToast = useToast()
  const clientId = client?._id
  const templateId = template?._id
  const dialog = useRef(null)
  const nextId = useRef(0)
  const [exercises, setExercises] = useState([])
  const [openExerciseId, setOpenExerciseId] = useState(null)
  const [sharedDays, setSharedDays] = useState([])
  const [catalog, setCatalog] = useState([])
  const [catalogStatus, setCatalogStatus] = useState('')
  const [runId, setRunId] = useState(null)
  const [scheduled, setScheduled] = useState(false)
  const [scheduledDate, setScheduledDate] = useState(null)
  const [weeks, setWeeks] = useState([])
  const [weekId, setWeekId] = useState(null)
  const [currentWeekId, setCurrentWeekId] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [templates, setTemplates] = useState(null)
  const [assignment, setAssignment] = useState('')
  const [assigned, setAssigned] = useState(false)
  const assignmentRequest = useRef(null)
  const [catalogTarget, setCatalogTarget] = useState(null)
  const catalogId = useId()
  const dropdownTrigger = useRef(null)
  const search = useRef(null)
  useEffect(() => {
    if (catalogTarget !== 'add' || !search.current) return
    search.current.focus({ preventScroll: true })
    search.current.scrollIntoView({ block: 'center', inline: 'nearest' })
  }, [catalogTarget])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const terms = searchText(query.trim()).split(/\s+/).filter(Boolean)
  const matches = catalog.filter(item => terms.every(term => item.searchName.includes(term)))
  const firstResult = page * pageSize
  const visibleMatches = matches.slice(firstResult, firstResult + pageSize)
  function filterCatalog(value) {
    setQuery(value)
    setPage(0)
  }

  function openCatalog(target, trigger) {
    if (catalogTarget === target) return
    dropdownTrigger.current = trigger
    filterCatalog('')
    setCatalogTarget(target)
  }

  function closeCatalog() {
    dropdownTrigger.current?.focus()
    setCatalogTarget(null)
  }

  const catalogResults = catalogTarget === null ? null
    : catalogStatus === 'loading' ? <LoadingSkeleton label={t("Cargando catálogo…")} />
    : <>
    {visibleMatches.length > 0 && <ul className="catalog-results" aria-label={t("Ejercicios encontrados")}>
      {visibleMatches.map(({ _id, name, sourceUrl, imageUrl, instructions }) => <li key={_id}>
        <button className="secondary" type="button" disabled={saving || (catalogTarget === 'add' && exercises.length >= 30)}
          onClick={() => {
            const selected = { name, sourceUrl: sourceUrl ?? '', imageUrl: imageUrl ?? '', instructions: instructions ?? {} }
            if (catalogTarget === 'add') add(selected)
            else changeExercises(rows => rows.map(row => row.rowId === catalogTarget ? { ...row, ...selected } : row))
            closeCatalog()
          }}>{name}</button>
      </li>)}
    </ul>}
    <div className="actions catalog-pagination">
      <p className="muted" role="status">{catalogStatus || (matches.length
        ? `${firstResult + 1}–${firstResult + visibleMatches.length} ${t("de un total de")} ${matches.length} ${t("ejercicios")}`
        : t("No se encontraron ejercicios."))}</p>
      {matches.length > pageSize && <div className="actions">
        <button className="secondary" type="button" disabled={page === 0}
          onClick={() => setPage(page - 1)}>{t("Anterior")}</button>
        <button className="secondary" type="button" disabled={firstResult + pageSize >= matches.length}
          onClick={() => setPage(page + 1)}>{t("Siguiente")}</button>
      </div>}
    </div>
  </>

  function loadExercises(rows) {
    setCatalogTarget(null)
    setOpenExerciseId(null)
    setExercises(rows.map(exercise => ({ ...exercise, rowId: nextId.current++ })))
  }

  function selectWeek(id, available = weeks) {
    setWeekId(id ?? null)
    const rows = available.find(week => week._id === id)?.exercises ?? []
    const firstDays = rows.length ? exerciseDays(rows[0]) : []
    const sameDays = rows.every(row => {
      const days = exerciseDays(row)
      return days.length === firstDays.length && days.every(day => firstDays.includes(day))
    })
    setSharedDays(sameDays ? firstDays : [])
    loadExercises(rows)
    setDirty(false)
  }

  function updatePlan(plan, selected = plan.currentWeekId ?? plan.weeks.at(-1)?._id) {
    setWeeks(plan.weeks)
    setCurrentWeekId(plan.currentWeekId)
    selectWeek(selected, plan.weeks)
  }

  useEffect(() => {
    if (!staff && !guided) dialog.current.showModal()
    let active = true
    setLoading(true)
    let requestId
    if (guided) {
      const page = window.history.state
      requestId = page?.workoutRequestId ?? crypto.randomUUID()
      if (!page?.workoutRequestId) window.history.replaceState({ ...page, workoutRequestId: requestId }, '')
    }
    const load = guided ? api('workout/start', { gymId, requestId }) :
      api((templateId ? 'workout-templates/' : 'workout/') + gymId + '/' + (templateId ?? clientId))
    load.then(result => {
        if (!active) return
        if (guided) {
          setScheduled(Boolean(result.scheduled))
          setScheduledDate(result.scheduledDate ?? null)
          setRunId(result._id)
          loadExercises(result.exercises)
        } else updatePlan(result)
        setLoaded(true)
      })
      .catch(error => { if (active) setError(error.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [api, gymId, clientId, templateId, staff, guided])

  useEffect(() => {
    if (!staff) return
    let active = true
    setCatalogStatus('loading')
    api('exercises/' + gymId).then(({ exercises }) => {
      if (!active) return
      setCatalog(localizedCatalog(exercises))
      setCatalogStatus('')
    }).catch(() => { if (active) setCatalogStatus(t("No se pudo cargar el catálogo.")) })
    return () => { active = false }
  }, [api, gymId, staff])

  function changeExercises(update) {
    setExercises(update)
    setDirty(true)
  }
  function add(exercise) {
    const row = { ...blank, ...exercise, days: sharedDays, rowId: nextId.current++ }
    changeExercises(rows => [...rows, row])
    setOpenExerciseId(row.rowId)
  }

  function moveExercise(rowId, direction) {
    changeExercises(rows => {
      const index = rows.findIndex(row => row.rowId === rowId)
      const target = index + direction
      if (index < 0 || target < 0 || target >= rows.length) return rows
      const ordered = [...rows]
      ordered[index] = rows[target]
      ordered[target] = rows[index]
      return ordered
    })
  }

  async function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    setSaving(true)
    setError('')
    try {
      const plan = await api('workout', { gymId, clientId, templateId, weekId, exercises: exercises.map(({ rowId, sets, reps, weight, durationSeconds, ...fields }) => ({
        ...fields, sets: Number(sets), reps: reps === 'max' ? reps : Number(reps), weight: String(weight),
        ...(durationSeconds != null && durationSeconds !== '' && { durationSeconds: Number(durationSeconds) })
      })) })
      updatePlan(plan, weekId)
      showToast("Semana guardada.")
    } catch (error) {
      const row = error.field && form.elements.namedItem(error.field)?.closest('[data-exercise-row]')
      if (row) flushSync(() => setOpenExerciseId(Number(row.dataset.exerciseRow)))
      if (!showFieldError(form, error, t)) setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function addWeek(copy = false) {
    setSaving(true)
    setError('')
    try {
      const plan = await api('workout/weeks', { gymId, clientId, templateId, ...(copy && { copyWeekId: weekId }) })
      updatePlan(plan, plan.weekId)
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function loadTemplates(event) {
    if (!event.currentTarget.open || templates) return
    try {
      const result = await api('workout-templates/' + gymId)
      setTemplates(result.templates.filter(item => item.ready))
    } catch (error) {
      setError(error.message)
    }
  }

  async function assignTemplate() {
    if (!assignment || dirty || saving) return
    assignmentRequest.current ??= crypto.randomUUID()
    setSaving(true)
    setAssigned(false)
    setError('')
    try {
      const plan = await api('workout-templates/assign', { gymId, clientId, templateId: assignment, requestId: assignmentRequest.current })
      updatePlan(plan, plan.weekId)
      assignmentRequest.current = null
      setAssignment('')
      setAssigned(true)
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const Container = staff || guided ? 'section' : 'dialog'
  const workoutClass = guided ? 'guided-workout-page' : staff ? 'workout-page' : 'workout-dialog'
  return <Container ref={dialog} className={workoutClass} aria-labelledby="workout-title"
    onCancel={Container === 'dialog' ? event => { event.preventDefault(); onClose() } : undefined}>
    {staff ? <h2 id="workout-title">{template?.name ?? t("Editar plan de entrenamiento")}</h2>
      : guided ? <PageTitle id="workout-title" gym={gym}>{t("Rutina del día")}</PageTitle> : <h2 id="workout-title">{t("Mi plan de entrenamiento")}</h2>}
    {loading && <LoadingSkeleton label={t("Cargando plan…")} />}
    {error && <p className="error" role="alert">{t(error)}</p>}
    {guided && scheduledDate && <p className="workout-schedule-alert" role="alert">
      {t("Esta rutina está programada para otro día.")}{' '}
      <time dateTime={scheduledDate}>{new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })
        .format(new Date(scheduledDate + 'T00:00:00Z'))}</time>
    </p>}
    {loaded && !guided && <div className="workout-weeks">
      <div className={staff ? "workout-week-controls" : undefined}>
        {weeks.length > 0 && <label>{t("Semana")}<select value={weekId ?? ''} disabled={saving || dirty}
          onChange={event => { setError(''); selectWeek(event.target.value) }}>
          {weeks.map((week, index) => <option key={week._id} value={week._id}>
            {t("Semana") + ' '} {index + 1}{!templateId && ' · ' + weekDate(week.start) + t(" al ") + weekDate(week.end)}
            {!templateId && week._id === currentWeekId ? t(" · Actual") : ''}
          </option>)}
        </select></label>}
        {staff && <>
          <button type="button" className="secondary" disabled={saving || dirty || weeks.length >= 52} onClick={() => addWeek()}>{t("Agregar semana")}</button>
          {weekId && <button type="button" className="secondary" disabled={saving || dirty || weeks.length >= 52}
            onClick={() => addWeek(true)}>{t("Copiar semana")}</button>}
        </>}
      </div>
      {staff && !templateId && <details className="workout-template-picker" onToggle={loadTemplates}>
        <summary>{t("Asignar plantilla")}</summary>
        <div className="workout-template-form">
          {templates?.length > 0 ? <>
            <label>{t("Plantilla")}<select value={assignment} disabled={dirty || saving}
              onChange={event => { setAssignment(event.target.value); assignmentRequest.current = null; setAssigned(false) }}>
              <option value="">{t("Elegí una plantilla")}</option>
              {templates.map(item => <option key={item._id} value={item._id}>{item.name} · {item.weeks} {item.weeks === 1 ? t('semana') : t('semanas')}</option>)}
            </select></label>
            <p>{t("Se agregará una copia a partir de la primera semana disponible.")}</p>
            <button type="button" disabled={!assignment || dirty || saving} onClick={assignTemplate}>{t("Asignar al socio")}</button>
          </> : templates ? <p>{t("No hay plantillas con ejercicios para asignar.")}</p> : null}
          {assigned && <p role="status">{t("Plantilla asignada. Podés editar la copia de este socio.")}</p>}
        </div>
      </details>}
      {dirty && <p className="muted">{t("Guardá o descartá los cambios antes de cambiar o copiar la semana.")}</p>}
    </div>}
    {loaded && !staff && (exercises.length
      ? (guided ? <GuidedWorkout exercises={exercises} onFinish={async () => {
          await api('workout/finish', { gymId, runId })
        }} />
        : exercises.some(exercise => exerciseDays(exercise).length)
          ? [0, ...workoutDays.map((_, index) => index + 1)].map(day => {
            const rows = exercises.filter(exercise => {
              const days = exerciseDays(exercise)
              return day ? days.includes(day) : !days.length
            })
            return rows.length > 0 &&
            <section key={day} className="workout-day">
              <h3>{day ? t(workoutDays[day - 1]) : t("Todos los días")}</h3>
              <ol className="workout-list">{rows.map(exercise => <ExerciseSummary key={exercise.rowId} exercise={exercise} />)}</ol>
            </section>
          })
          : <ol className="workout-list">{exercises.map(exercise => <ExerciseSummary key={exercise.rowId} exercise={exercise} />)}</ol>)
      : <p>{guided ? (scheduled ? t("Hoy no tenés ejercicios programados.") : t("No hay ejercicios asignados para esta semana."))
        : weekId ? t("Esta semana todavía no tiene ejercicios.") : t("Todavía no tenés un plan en este centro de entrenamiento.")}</p>)}
    {staff ? loaded && weekId && <ValidatedForm onSubmit={save}>
      {exercises.length > 1 && <div className="card">
        <WorkoutDayPicker label={t("Días para todos los ejercicios")} days={sharedDays}
          onChange={setSharedDays} disabled={saving}>
          <div className="actions">
            <button type="button" className="secondary"
              onClick={() => {
                changeExercises(rows => rows.map(row => ({ ...row, days: sharedDays })))
                showToast("Fueron aplicados")
              }}>
              {t("Aplicar a todos los ejercicios")}
            </button>
          </div>
          <small className="muted">{t("También podés ajustar los días de cada ejercicio por separado.")}</small>
        </WorkoutDayPicker>
      </div>}
      {exercises.map((exercise, index) => <ExerciseFields key={exercise.rowId} exercise={exercise} index={index} total={exercises.length}
        expanded={openExerciseId === exercise.rowId} onOpen={() => setOpenExerciseId(exercise.rowId)}
        nameSearch={{
          active: catalogTarget === exercise.rowId,
          id: catalogId + '-name',
          query,
          results: catalogResults,
          open: trigger => openCatalog(exercise.rowId, trigger),
          filter: filterCatalog,
          dismiss: () => { if (catalogTarget === exercise.rowId) setCatalogTarget(null) }
        }}
        onMove={direction => moveExercise(exercise.rowId, direction)}
        onChange={(name, value) => changeExercises(rows => rows.map(row => row.rowId === exercise.rowId ? { ...row, [name]: value } : row))}
        onRemove={() => {
          if (catalogTarget === exercise.rowId) setCatalogTarget(null)
          changeExercises(rows => rows.filter(row => row.rowId !== exercise.rowId))
        }} />)}
      <div className="actions workout-sources">
        <button type="button" aria-expanded={catalogTarget === 'add'} aria-controls={catalogId}
          onClick={event => catalogTarget === 'add' ? setCatalogTarget(null) : openCatalog('add', event.currentTarget)}>{t("Agregar ejercicio")}</button>
      </div>
      <div id={catalogId} hidden={catalogTarget !== 'add'} className="card exercise-catalog"
        onKeyDown={event => { if (event.key === 'Escape') closeCatalog() }}>
        <div className="catalog-dropdown">
          <label>{t("Buscar por nombre")}<input ref={search} type="search" value={query} placeholder={t("Por ejemplo, sentadilla")}
            onChange={event => filterCatalog(event.target.value)}
            onKeyDown={event => { if (event.key === 'Enter') event.preventDefault() }} /></label>
          {catalogTarget === 'add' && catalogResults}
        </div>
      </div>
      <div className="actions">
        {dirty && <button className="secondary" type="button" disabled={saving} onClick={() => selectWeek(weekId)}>{t("Descartar cambios")}</button>}
        <button disabled={saving || !dirty}>{t("Guardar semana")}</button>
      </div>
    </ValidatedForm> : !guided && <div className="actions"><button className="secondary" onClick={onClose}>{t("Cerrar")}</button></div>}
  </Container>
}
