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
      sourceUrl: record.sourceUrl, imageUrl: record.imageUrl, imageStorageUrl: record.imageStorageUrl,
      instructions: record.instructions,
      searchName: searchText(names.join(' '))
    }]
  }).sort((first, second) => first.name.localeCompare(second.name, 'es'))
}
const pageSize = 50
const weekDate = date => date.split('-').reverse().join('/')
const shiftDate = (date, days) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10)
const workoutDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const exerciseDays = exercise => exercise.days ?? (exercise.day ? [exercise.day] : [])
const blank = { name: '', sets: '', reps: '', weight: '0', notes: '', instructions: {}, sourceUrl: '', imageUrl: '' }
const languageNames = { es: 'Español', en: 'Inglés', pt: 'Portugués', it: 'Italiano', fr: 'Francés', de: 'Alemán' }
const instructionTexts = exercise => ({ ...(exercise.notes && { es: exercise.notes }), ...exercise.instructions })
const defaultLanguage = languages => languages.includes('es') ? 'es' : (languages[0] ?? 'es')

function commonExerciseDays(rows) {
  const first = rows.length ? exerciseDays(rows[0]) : []
  return rows.every(row => {
    const days = exerciseDays(row)
    return days.length === first.length && days.every(day => first.includes(day))
  }) ? first : []
}

function serializeExercises(exercises) {
  return exercises.map(({ rowId, sets, reps, weight, durationSeconds, imageStorageUrl, ...fields }) => ({
    ...fields, sets: Number(sets), reps: reps === 'max' ? reps : Number(reps), weight: String(weight),
    ...(durationSeconds != null && durationSeconds !== '' && { durationSeconds: Number(durationSeconds) })
  }))
}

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

function ExercisePreview({ name, imageUrl, imageStorageUrl }) {
  const { t } = useLanguage()
  const [failedImages, setFailedImages] = useState([])
  const image = [imageStorageUrl, imageUrl].find(url => /^https:\/\//i.test(url ?? '') && !failedImages.includes(url))
  if (!image) return <p className="muted">{t("Imagen no disponible.")}</p>
  return <img key={image} className="exercise-preview" src={image} alt={t("Demostración de ") + name}
    loading="lazy" referrerPolicy="no-referrer" onError={() => setFailedImages(urls => [...urls, image])} />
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

function PencilIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 5 4 4M4 20l4.5-1L20 7.5a2.8 2.8 0 0 0-4-4L4.5 15Z" />
  </svg>
}

function TrashIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" />
  </svg>
}

function ExerciseFields({ exercise, index, onChange, nameSearch }) {
  const { t } = useLanguage()
  const panelId = useId()
  const nameHelpId = `${panelId}-name-help`
  const nameInput = useRef(null)
  const [editingName, setEditingName] = useState(false)
  const [previousReps, setPreviousReps] = useState('')
  const editNameLabel = t("Editar nombre")
  const repsId = `${panelId}-reps`
  const maxReps = exercise.reps === 'max'
  const values = instructionTexts(exercise)
  const language = defaultLanguage(Object.keys(values))
  const field = name => ({
    name: `exercise-${index}-${name}`,
    value: exercise[name] ?? '',
    onChange: event => onChange(name, event.target.value)
  })
  return <div className="workout-fields">
    <div className="workout-exercise-panel">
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
          <PencilIcon />
        </button>
        {editingName && <small id={nameHelpId} className="muted workout-name-help">{t("Podés cambiar el nombre del ejercicio.")}</small>}
        {nameSearch.active && <div id={nameSearch.id} className="catalog-dropdown workout-name-results">{nameSearch.results}</div>}
      </div>
      <WorkoutDayPicker name={`exercise-${index}-days`} label={t("Días de entrenamiento")} days={exerciseDays(exercise)} onChange={days => onChange('days', days)} />
      <div className="workout-numbers">
        <label><span>{t("Series")}</span><input {...field('sets')} type="number" min="1" max="100" required /></label>
        <div className="workout-reps-field">
          <label htmlFor={repsId}>{t("Repeticiones por serie")}</label>
          <div className="workout-reps-control" data-error-group>
            <input {...field('reps')} id={repsId} type="number" min="1" max="1000"
              value={maxReps ? '' : exercise.reps ?? ''} disabled={maxReps} required={!maxReps} />
            <label className="checkbox-field workout-reps-max">
              <input type="checkbox" checked={maxReps} onChange={event => {
                const checked = event.target.checked
                if (checked) setPreviousReps(exercise.reps ?? '')
                onChange('reps', checked ? 'max' : previousReps)
              }} />
              {t("Máximas")}
            </label>
          </div>
        </div>
        <label><span>{t("Peso (kg)")}</span><input {...field('weight')} inputMode="decimal" placeholder="0" maxLength={7}
          pattern="[0-9]{1,4}([,.][0-9]{1,2})?" required /></label>
        <label>
          <span>{t("Tiempo (segundos)")}</span>
          <input {...field('durationSeconds')} type="number" min="1" max={Number.MAX_SAFE_INTEGER} />
          <small className="muted">{t("por cada serie")}</small>
        </label>
      </div>
      <div className="workout-exercise-instructions">
        <ExercisePreview key={JSON.stringify([exercise.imageStorageUrl, exercise.imageUrl])}
          name={exercise.name} imageUrl={exercise.imageUrl} imageStorageUrl={exercise.imageStorageUrl} />
        <label>{t("Indicaciones")}<textarea name={`exercise-${index}-instructions`} value={values[language] ?? ''} lang={language}
          onChange={event => onChange('instructions', { ...exercise.instructions, [language]: event.target.value })}
          maxLength={300} rows={3} /></label>
      </div>
    </div>
  </div>
}

function WorkoutWeekDateDialog({ start, onApply, onClose }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return <dialog ref={dialog} aria-labelledby={titleId} onCancel={event => {
    event.preventDefault()
    onClose()
  }}>
    <h2 id={titleId}>{t("Cambiar fecha")}</h2>
    <ValidatedForm onSubmit={event => {
      event.preventDefault()
      const form = event.currentTarget
      const message = onApply(new FormData(form).get('start'))
      if (message) showFieldError(form, { message }, t, 'start')
      else onClose()
    }}>
      <label>{t("Fecha de inicio")}
        <input type="date" name="start" defaultValue={start} min="1000-01-01" max="9999-12-25" required autoFocus />
      </label>
      <small className="muted">{t("Las siguientes semanas se acomodan a la nueva fecha.")}</small>
      <div className="actions">
        <button type="button" className="secondary" onClick={onClose}>{t("Cancelar")}</button>
        <button type="submit">{t("Aplicar fecha")}</button>
      </div>
    </ValidatedForm>
  </dialog>
}

function DeleteWeekDialog({ number, onConfirm, onClose }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return <dialog ref={dialog} aria-labelledby={titleId} onCancel={event => {
    event.preventDefault()
    onClose()
  }}>
    <h2 id={titleId}>{t("Borrar semana")}</h2>
    <p><strong>{t("Semana")} {number}</strong></p>
    <p>{t("La semana y sus ejercicios se borrarán al guardar los cambios.")}</p>
    <div className="actions">
      <button type="button" className="secondary" autoFocus onClick={onClose}>{t("Cancelar")}</button>
      <button type="button" onClick={onConfirm}>{t("Borrar semana")}</button>
    </div>
  </dialog>
}

function useTouchExerciseDrag(board, onMove) {
  const gesture = useRef(null)
  const frame = useRef(null)
  const [target, setTarget] = useState(null)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function findTarget(pointer) {
    const hit = document.elementFromPoint(pointer.x, pointer.y)
    const column = hit?.closest('[data-week-id]')
    if (!column || !board.current?.contains(column)) return null
    const weekId = column.dataset.weekId
    const length = Number(column.dataset.exerciseCount)
    if (weekId !== pointer.weekId && length >= 30) return null
    const row = hit.closest('[data-exercise-index]')
    return { weekId, index: row ? Number(row.dataset.exerciseIndex) : length }
  }

  function track() {
    const pointer = gesture.current
    if (!pointer?.moved) return
    const edge = Math.min(72, window.innerHeight / 5)
    const top = Math.max(0, edge - pointer.y)
    const bottom = Math.max(0, pointer.y - (window.innerHeight - edge))
    if (top || bottom) window.scrollBy(0, (bottom - top) / 5)
    const next = findTarget(pointer)
    setTarget(current => current?.weekId === next?.weekId && current?.index === next?.index ? current : next)
    frame.current = requestAnimationFrame(track)
  }

  function start(event, weekId, index) {
    if (event.pointerType !== 'touch' || !event.isPrimary || gesture.current) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = {
      pointerId: event.pointerId, weekId, index,
      x: event.clientX, y: event.clientY, moved: false
    }
  }

  function move(event) {
    const pointer = gesture.current
    if (pointer?.pointerId !== event.pointerId) return
    if (!pointer.moved && Math.hypot(pointer.x - event.clientX, pointer.y - event.clientY) < 6) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    if (!pointer.moved) {
      pointer.moved = true
      frame.current = requestAnimationFrame(track)
    }
  }

  function finish(event) {
    const pointer = gesture.current
    if (pointer?.pointerId !== event.pointerId) return
    cancelAnimationFrame(frame.current)
    gesture.current = null
    setTarget(null)
    if (event.type !== 'pointerup' || !pointer.moved) return
    const next = findTarget({ ...pointer, x: event.clientX, y: event.clientY })
    if (next) onMove(pointer.weekId, pointer.index, next.weekId, next.index)
  }

  return { target, start, move, finish, isActive: () => gesture.current !== null }
}

function WorkoutWeekColumn({ week, number, dated, current, rows, saving, canCopy, onEdit, onAdd, onCopy, onDelete,
  drag, setDrag, onMove, touchDrag, canMoveBetween, onMoveAdjacent, onReschedule }) {
  const { t } = useLanguage()
  const [dropTarget, setDropTarget] = useState(null)
  const [editingDate, setEditingDate] = useState(false)
  const headingId = useId()

  const canDrop = drag && !saving && (drag.weekId === week._id || rows.length < 30)
  const highlighted = touchDrag.target?.weekId === week._id ? touchDrag.target.index : canDrop ? dropTarget : null
  const dropIndex = event => Number(event.target.closest('[data-exercise-index]')?.dataset.exerciseIndex ?? rows.length)

  return <section className={highlighted === rows.length ? "template-week is-drop-target" : "template-week"}
    aria-labelledby={headingId}
    onDragOver={event => {
      if (!canDrop) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
      setDropTarget(dropIndex(event))
    }}
    onDragLeave={event => {
      if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget)) setDropTarget(null)
    }}
    onDrop={event => {
      if (!canDrop) return
      event.preventDefault()
      onMove(drag.weekId, drag.index, week._id, dropIndex(event))
      setDropTarget(null)
      setDrag(null)
    }}>
    <header className="template-week-header">
      <h3 id={headingId}>{t("Semana")} {number}</h3>
      <span className="muted">{rows.length} {t(rows.length === 1 ? "ejercicio" : "ejercicios")}</span>
    </header>
    {dated && <div className="template-week-date">
      <p className="muted">
        <time dateTime={week.start}>{weekDate(week.start)}</time>{t(" al ")}
        <time dateTime={week.end}>{weekDate(week.end)}</time>{current && t(" · Actual")}
      </p>
      <button type="button" className="secondary template-week-date-edit" disabled={saving}
        aria-label={t("Cambiar fecha") + ' · ' + t("Semana") + ' ' + number} title={t("Cambiar fecha")}
        aria-haspopup="dialog" onClick={() => setEditingDate(true)}>
        <PencilIcon />
      </button>
      {editingDate && <WorkoutWeekDateDialog start={week.start} onApply={onReschedule} onClose={() => setEditingDate(false)} />}
    </div>}
    <ol className="template-week-exercises">
      {rows.map((exercise, index) => <li key={exercise._id ?? exercise.rowId}
        data-exercise-index={index}
        className={highlighted === index ? "template-exercise is-drop-target" : "template-exercise"}
        draggable={!saving && (rows.length > 1 || canMoveBetween)}
        onDragStart={event => {
          if (touchDrag.isActive()) {
            event.preventDefault()
            return
          }
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', exercise.name)
          setDrag({ weekId: week._id, index })
        }}
        onDragEnd={() => {
          setDropTarget(null)
          setDrag(null)
        }}>
        <button className="secondary template-exercise-open" type="button" disabled={saving}
          aria-haspopup="dialog" onClick={() => onEdit(index)}>
          <strong>{exercise.name}</strong>
          <small className="muted">{exercise.sets} × {exercise.reps === 'max' ? t("Máximas") : exercise.reps}
            {exercise.durationSeconds ? ' · ' + exercise.durationSeconds + ' s' : ''}</small>
        </button>
        {(rows.length > 1 || canMoveBetween) && <button className="secondary template-exercise-handle" type="button" disabled={saving}
          aria-label={t("Reordenar ejercicio con las flechas del teclado") + ' · ' + exercise.name}
          title={t("Arrastrar para reordenar")}
          onPointerDown={event => touchDrag.start(event, week._id, index)}
          onKeyDown={event => {
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault()
              onMove(week._id, index, week._id, index + (event.key === 'ArrowUp' ? -1 : 1))
            }
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              onMoveAdjacent(index, event.key === 'ArrowLeft' ? -1 : 1)
            }
          }}>
          <span aria-hidden="true" />
        </button>}
      </li>)}
    </ol>
    {rows.length === 0 && <p className="muted">{t("Esta semana todavía no tiene ejercicios.")}</p>}
    <button type="button" className="template-text-button" disabled={saving || rows.length >= 30} aria-haspopup="dialog" onClick={onAdd}>
      + {t("Agregar ejercicio")}
    </button>
    <footer className="template-week-footer">
      <button type="button" className="secondary" disabled={saving || !canCopy} onClick={() => onCopy(week._id)}>
        {t("Copiar semana")}
      </button>
      <button type="button" className="secondary template-week-delete" disabled={saving}
        aria-label={t("Borrar semana") + ' · ' + t("Semana") + ' ' + number} title={t("Borrar semana")}
        aria-haspopup="dialog" onClick={onDelete}>
        <TrashIcon />
      </button>
    </footer>
  </section>
}

function WorkoutExerciseDialog({ exercise, index, adding, nameSearch, onChange, onCancel, onApply, onRemove }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const titleId = useId()
  const removeLabel = t("Quitar ejercicio")

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return <dialog ref={dialog} className="template-exercise-dialog" aria-labelledby={titleId} onCancel={event => {
    event.preventDefault()
    onCancel()
  }}>
    <h2 id={titleId} tabIndex={-1} autoFocus>{t(adding ? "Agregar ejercicio" : "Editar ejercicio")}</h2>
    <ValidatedForm onSubmit={event => {
      event.preventDefault()
      if (!exercise.name?.trim()) {
        showFieldError(event.currentTarget, { message: "Ingresá un nombre para el ejercicio." }, t, `exercise-${index}-name`)
        return
      }
      onApply()
    }}>
      <ExerciseFields exercise={exercise} index={index} nameSearch={nameSearch}
        onChange={onChange} />
      <div className="actions template-exercise-actions">
        {!adding && <button className="secondary workout-remove-exercise" type="button" onClick={onRemove}
          aria-label={removeLabel} title={removeLabel}>
          <TrashIcon />
        </button>}
        <button type="button" className="secondary" onClick={onCancel}>{t("Cancelar")}</button>
        <button>{t(adding ? "Agregar ejercicio" : "Aplicar cambios")}</button>
      </div>
    </ValidatedForm>
  </dialog>
}

function scheduleSeriesTone(audio, start, level, frequency, length) {
  const volume = audio.createGain()
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(level, start + 0.012)
  volume.gain.setValueAtTime(level, start + length - 0.07)
  volume.gain.linearRampToValueAtTime(0, start + length)
  volume.connect(audio.destination)

  const tone = audio.createOscillator()
  tone.type = 'triangle'
  tone.frequency.setValueAtTime(frequency, start)
  tone.connect(volume)
  tone.start(start)
  tone.stop(start + length)
  tone.onended = () => {
    tone.disconnect()
    volume.disconnect()
  }
}

const seriesCountdownSeconds = 3
const seriesStartCueSeconds = 0.4

function scheduleTimedSeries(audio, duration) {
  const start = audio.currentTime + 0.02
  for (let second = 0; second < seriesCountdownSeconds; second++) {
    scheduleSeriesTone(audio, start + second, 0.28, 740, 0.2)
  }
  const cue = start + seriesCountdownSeconds
  scheduleSeriesTone(audio, cue, 0.46, 880, seriesStartCueSeconds)
  scheduleSeriesTone(audio, cue + seriesStartCueSeconds + duration, 0.72, 1000, 0.6)
}

function GuidedSeriesTimer({ duration, sets }) {
  const { t } = useLanguage()
  const [remaining, setRemaining] = useState(duration)
  const [completed, setCompleted] = useState(0)
  const [phase, setPhase] = useState('ready')
  const running = phase !== 'ready'
  const preparing = phase === 'countdown'
  const audio = useRef(null)
  const previousAudioType = useRef(null)
  const interval = useRef(null)
  const titleId = useId()

  useEffect(() => () => {
    window.clearInterval(interval.current)
    const context = audio.current
    audio.current = null
    if (context && context.state !== 'closed') context.close().catch(() => {})
    if (previousAudioType.current !== null && navigator.audioSession?.type === 'playback') {
      navigator.audioSession.type = previousAudioType.current
      previousAudioType.current = null
    }
  }, [])

  useEffect(() => {
    if (!running || !navigator.wakeLock) return
    let active = true
    let requesting = false
    let lock = null

    async function keepScreenOn() {
      if (!active || requesting || (lock && !lock.released) || document.visibilityState !== 'visible') return
      requesting = true
      try {
        const requested = await navigator.wakeLock.request('screen')
        if (active) lock = requested
        else await requested.release()
      } catch {
        // The timer keeps running if the device declines the screen lock.
      } finally {
        requesting = false
      }
    }

    document.addEventListener('visibilitychange', keepScreenOn)
    keepScreenOn()
    return () => {
      active = false
      document.removeEventListener('visibilitychange', keepScreenOn)
      if (lock && !lock.released) lock.release().catch(() => {})
    }
  }, [running])

  function start() {
    if (interval.current !== null || completed >= sets) return
    try {
      const Audio = window.AudioContext ?? window.webkitAudioContext
      if (Audio) {
        // Safari can treat Web Audio as silent-mode audio unless it is routed as media.
        if (navigator.audioSession && previousAudioType.current === null) {
          previousAudioType.current = navigator.audioSession.type
          navigator.audioSession.type = 'playback'
        }
        audio.current ??= new Audio()
        if (audio.current.state !== 'running') audio.current.resume().catch(() => {})
        scheduleTimedSeries(audio.current, duration)
      }
    } catch {
      // Countdown and completion status are still available when audio is unavailable.
    }

    const countdownEnd = performance.now() + seriesCountdownSeconds * 1000
    const exerciseStart = countdownEnd + seriesStartCueSeconds * 1000
    const deadline = exerciseStart + duration * 1000
    setRemaining(seriesCountdownSeconds)
    setPhase('countdown')
    interval.current = window.setInterval(() => {
      const now = performance.now()
      if (now < exerciseStart) {
        setRemaining(Math.max(0, Math.ceil((countdownEnd - now) / 1000)))
        return
      }
      const seconds = Math.max(0, Math.ceil((deadline - now) / 1000))
      setRemaining(seconds)
      if (seconds > 0) {
        setPhase('exercise')
        return
      }
      window.clearInterval(interval.current)
      interval.current = null
      setCompleted(completed + 1)
      setPhase('ready')
    }, 100)
  }

  const done = completed >= sets
  const clock = preparing ? String(remaining) : Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0')

  return <section className="card guided-series-timer" aria-labelledby={titleId}>
    <div>
      <h3 id={titleId}>{t("Temporizador")}</h3>
      <p className="muted">{t("Serie")} {Math.min(completed + 1, sets)} {t("de")} {sets}</p>
    </div>
    <div className="guided-series-clock" role="timer" aria-label={t(preparing ? "Cuenta regresiva para iniciar" : "Tiempo restante")}>{clock}</div>
    {!done && <button type="button" disabled={running} onClick={start}>
      {!running && <span aria-hidden="true">▶ </span>}
      {t(preparing ? "Preparación" : running ? "Serie en curso" : "Iniciar serie")}
    </button>}
    <p className="muted guided-series-status" role="status">
      {running ? '' : done ? t("Series completadas.") : completed > 0 ? t("Serie terminada. Iniciá la siguiente cuando estés listo.") : ''}
    </p>
  </section>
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
    <div className="victory-visual" aria-hidden="true">
      <img className="victory-art" src="/workouts/celebracion-rutina.webp" width="960" height="640" alt="" />
      <div className="victory-stars">
        {Array.from({ length: 6 }, (_, index) => <img className="victory-star" key={index}
          src="/workouts/estrella-celebracion.webp" width="96" height="96" alt="" />)}
      </div>
    </div>
    <h3 ref={completion} tabIndex={-1}>{t("¡Bien! Completaste el plan del día")}</h3>
  </div>

  return <div className="guided-workout">
    <p className="muted" role="status">{t("Ejercicio") + ' '} {step + 1} {' ' + t("de") + ' '} {exercises.length}</p>
    <ul className="workout-list current-exercise">
      <ExerciseSummary key={exercise.rowId} exercise={exercise} />
    </ul>
    {exercise.durationSeconds > 0 && <GuidedSeriesTimer key={exercise.rowId}
      duration={exercise.durationSeconds} sets={exercise.sets} />}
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
  const [catalog, setCatalog] = useState([])
  const [catalogError, setCatalogError] = useState(false)
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [runId, setRunId] = useState(null)
  const [scheduled, setScheduled] = useState(false)
  const [scheduledDate, setScheduledDate] = useState(null)
  const [weeks, setWeeks] = useState([])
  const [weekDrafts, setWeekDrafts] = useState({})
  const [drag, setDrag] = useState(null)
  const [dateDrafts, setDateDrafts] = useState({})
  const [removedWeeks, setRemovedWeeks] = useState([])
  const [pendingDelete, setPendingDelete] = useState(null)
  const visibleWeeks = weeks.filter(week => !removedWeeks.includes(week._id))
  const [editingExercise, setEditingExercise] = useState(null)
  const board = useRef(null)
  const touchDrag = useTouchExerciseDrag(board, moveExercise)
  const [scrollToWeek, setScrollToWeek] = useState(null)
  useEffect(() => {
    if (!scrollToWeek) return
    const column = board.current?.querySelector('[data-week-id="' + CSS.escape(scrollToWeek) + '"]')
    column?.scrollIntoView({ block: 'nearest', inline: 'end' })
    setScrollToWeek(null)
  }, [scrollToWeek])
  const [weekId, setWeekId] = useState(null)
  const [currentWeekId, setCurrentWeekId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [templates, setTemplates] = useState(null)
  const [assignment, setAssignment] = useState('')
  const [assigned, setAssigned] = useState(false)
  const assignmentRequest = useRef(null)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const catalogId = useId()
  const dropdownTrigger = useRef(null)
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

  function openCatalog(trigger) {
    if (catalogOpen) return
    dropdownTrigger.current = trigger
    filterCatalog('')
    setCatalogOpen(true)
  }

  function closeCatalog() {
    dropdownTrigger.current?.focus()
    setCatalogOpen(false)
  }

  const catalogResults = !catalogOpen ? null
    : catalogLoading ? <LoadingSkeleton label={t("Cargando catálogo…")} />
    : <>
    {visibleMatches.length > 0 && <ul className="catalog-results" aria-label={t("Ejercicios encontrados")}>
      {visibleMatches.map(({ _id, name, sourceUrl, imageUrl, imageStorageUrl, instructions }) => <li key={_id}>
        <button className="secondary" type="button"
          onClick={() => {
            const selected = { name, sourceUrl: sourceUrl ?? '', imageUrl: imageUrl ?? '', imageStorageUrl: imageStorageUrl ?? '', instructions: instructions ?? {} }
            setEditingExercise(current => ({ ...current, exercise: { ...current.exercise, ...selected } }))
            closeCatalog()
          }}>{name}</button>
      </li>)}
    </ul>}
    <div className="actions catalog-pagination">
      <p className="muted" role="status">{catalogError ? t("No se pudo cargar el catálogo.") : (matches.length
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
    setCatalogOpen(false)
    setExercises(rows.map(exercise => ({ ...exercise, rowId: nextId.current++ })))
  }

  function selectWeek(id, available = weeks) {
    setWeekId(id ?? null)
    loadExercises(available.find(week => week._id === id)?.exercises ?? [])
  }

  function updatePlan(plan) {
    setWeeks(plan.weeks)
    setCurrentWeekId(plan.currentWeekId)
    if (!staff) selectWeek(plan.currentWeekId ?? plan.weeks.at(-1)?._id, plan.weeks)
  }

  useEffect(() => {
    if (!staff && !guided) dialog.current.showModal()
    let active = true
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
    setCatalogError(false)
    setCatalogLoading(true)
    api('exercises/' + gymId).then(({ exercises }) => {
      if (!active) return
      setCatalog(localizedCatalog(exercises))
    }).catch(() => { if (active) setCatalogError(true) })
      .finally(() => { if (active) setCatalogLoading(false) })
    return () => { active = false }
  }, [api, gymId, staff])

  function changeWeek(id, rows) {
    setWeekDrafts(drafts => ({ ...drafts, [id]: rows }))
  }

  function moveExercise(fromId, fromIndex, toId, toIndex) {
    if (saving || toIndex < 0) return
    const source = weeks.find(week => week._id === fromId)
    const destination = weeks.find(week => week._id === toId)
    if (!source || !destination) return
    const fromRows = [...(weekDrafts[fromId] ?? source.exercises)]
    if (!fromRows[fromIndex]) return
    if (fromId === toId) {
      const target = Math.min(toIndex, fromRows.length - 1)
      if (target === fromIndex) return
      const [exercise] = fromRows.splice(fromIndex, 1)
      fromRows.splice(target, 0, exercise)
      changeWeek(fromId, fromRows)
      return
    }
    const toRows = [...(weekDrafts[toId] ?? destination.exercises)]
    if (toRows.length >= 30) return
    const [exercise] = fromRows.splice(fromIndex, 1)
    toRows.splice(toIndex, 0, exercise)
    setWeekDrafts(drafts => ({ ...drafts, [fromId]: fromRows, [toId]: toRows }))
  }

  function discardChanges() {
    setWeekDrafts({})
    setDateDrafts({})
    setRemovedWeeks([])
    setError('')
  }

  async function saveChanges() {
    setSaving(true)
    setError('')
    try {
      const changes = weeks.flatMap(({ _id: weekId }) => {
        if (removedWeeks.includes(weekId)) return [{ weekId, remove: true }]
        const rows = weekDrafts[weekId]
        const start = dateDrafts[weekId]
        if (!rows && !start) return []
        return [{ weekId, ...(rows && { exercises: serializeExercises(rows) }), ...(start && { start }) }]
      })
      updatePlan(await api('workout/weeks/save', { gymId, clientId, templateId, changes }))
      discardChanges()
      showToast("Cambios guardados.")
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  function rescheduleWeek(index, start) {
    const previous = visibleWeeks[index - 1]
    if (previous && start <= shiftDate(dateDrafts[previous._id] ?? previous.start, 6)) {
      return "La fecha de inicio debe ser posterior al fin de la semana anterior."
    }
    const selected = visibleWeeks[index]
    const days = (Date.parse(start) - Date.parse(dateDrafts[selected._id] ?? selected.start)) / 86_400_000
    const shifted = visibleWeeks.slice(index).map(week => [week, shiftDate(dateDrafts[week._id] ?? week.start, days)])
    if (shifted.some(([, date]) => !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) || date > '9999-12-25')) {
      return "Fecha de inicio inválida."
    }
    setDateDrafts(drafts => {
      const next = { ...drafts }
      for (const [week, date] of shifted) {
        if (date === week.start) delete next[week._id]
        else next[week._id] = date
      }
      return next
    })
    setError('')
  }

  function openExercise(week, rows, index) {
    const adding = index === rows.length
    const exercise = adding ? { ...blank, days: commonExerciseDays(rows), rowId: nextId.current++ } : rows[index]
    setEditingExercise({ weekId: week._id, index, adding, exercise })
  }

  function closeExercise() {
    setCatalogOpen(false)
    setEditingExercise(null)
  }

  function applyExercise(remove = false) {
    const { weekId: id, index, adding, exercise } = editingExercise
    const rows = [...(weekDrafts[id] ?? weeks.find(week => week._id === id).exercises)]
    if (remove) rows.splice(index, 1)
    else rows.splice(index, adding ? 0 : 1, { ...exercise, name: exercise.name.trim() })
    changeWeek(id, rows)
    closeExercise()
  }

  async function addWeek(copyWeekId) {
    setSaving(true)
    setError('')
    try {
      const plan = await api('workout/weeks', { gymId, clientId, templateId, copyWeekId })
      updatePlan(plan)
      setScrollToWeek(plan.weekId)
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

  const hasDateDrafts = Object.keys(dateDrafts).length > 0
  const hasChanges = Object.keys(weekDrafts).length > 0 || hasDateDrafts || removedWeeks.length > 0

  async function assignTemplate() {
    if (!assignment || hasChanges || saving) return
    assignmentRequest.current ??= crypto.randomUUID()
    setSaving(true)
    setAssigned(false)
    setError('')
    try {
      const plan = await api('workout-templates/assign', { gymId, clientId, templateId: assignment, requestId: assignmentRequest.current })
      updatePlan(plan)
      setScrollToWeek(plan.weekId)
      assignmentRequest.current = null
      setAssignment('')
      setAssigned(true)
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (staff) return <section className="template-editor" aria-labelledby="workout-title">
    <div className="template-editor-heading">
      <h2 id="workout-title">{template?.name ?? t("Editar plan de entrenamiento")}</h2>
      {loaded && <div className="actions">
        <button className="secondary" type="button" disabled={saving || hasDateDrafts || removedWeeks.length > 0 || weeks.length >= 52}
          onClick={() => addWeek()}>+ {t("Agregar semana")}</button>
        {hasChanges && <button className="secondary" type="button" disabled={saving} onClick={discardChanges}>{t("Descartar cambios")}</button>}
        <button type="button" disabled={saving || !hasChanges} onClick={saveChanges}>{t("Guardar cambios")}</button>
      </div>}
    </div>
    {loading && <LoadingSkeleton label={t("Cargando plan…")} />}
    {error && <p className="error" role="alert">{t(error)}</p>}
    {loaded && !templateId && <details className="workout-template-picker" onToggle={loadTemplates}>
      <summary>{t("Asignar plantilla")}</summary>
      <div className="workout-template-form">
        {templates?.length > 0 ? <>
          <label>{t("Plantilla")}<select value={assignment} disabled={hasChanges || saving}
            onChange={event => { setAssignment(event.target.value); assignmentRequest.current = null; setAssigned(false) }}>
            <option value="">{t("Elegí una plantilla")}</option>
            {templates.map(item => <option key={item._id} value={item._id}>{item.name} · {item.weeks} {item.weeks === 1 ? t('semana') : t('semanas')}</option>)}
          </select></label>
          <p>{t("Se agregará una copia a partir de la primera semana disponible.")}</p>
          <button type="button" disabled={!assignment || hasChanges || saving} onClick={assignTemplate}>{t("Asignar al socio")}</button>
        </> : templates ? <p>{t("No hay plantillas con ejercicios para asignar.")}</p> : null}
        {hasChanges && <p className="muted">{t("Guardá o descartá los cambios antes de asignar una plantilla.")}</p>}
        {assigned && <p role="status">{t("Plantilla asignada. Podés editar la copia de este socio.")}</p>}
      </div>
    </details>}
    {loaded && <div className="template-board" ref={board}
      onPointerMove={touchDrag.move} onPointerUp={touchDrag.finish}
      onPointerCancel={touchDrag.finish} onLostPointerCapture={touchDrag.finish}>
      {visibleWeeks.map((week, index) => {
        const rows = weekDrafts[week._id] ?? week.exercises
        const start = dateDrafts[week._id]
        const displayedWeek = start ? { ...week, start, end: shiftDate(start, 6) } : week
        return <div key={week._id} data-week-id={week._id} data-exercise-count={rows.length}>
          <WorkoutWeekColumn week={displayedWeek} number={index + 1} dated={!templateId} current={week._id === currentWeekId}
            rows={rows} saving={saving} canCopy={weeks.length < 52 && !hasDateDrafts && removedWeeks.length === 0 && !weekDrafts[week._id]}
            onEdit={index => openExercise(week, rows, index)}
            onAdd={() => openExercise(week, rows, rows.length)}
            onCopy={addWeek}
            onDelete={() => setPendingDelete({ id: week._id, number: index + 1 })}
            drag={drag} setDrag={setDrag} onMove={moveExercise} touchDrag={touchDrag} canMoveBetween={visibleWeeks.length > 1}
            onMoveAdjacent={(rowIndex, direction) => {
              const neighbor = visibleWeeks[index + direction]
              if (neighbor) moveExercise(week._id, rowIndex, neighbor._id, rowIndex)
            }}
            onReschedule={start => rescheduleWeek(index, start)} />
        </div>
      })}
    </div>}
    {pendingDelete && <DeleteWeekDialog number={pendingDelete.number} onClose={() => setPendingDelete(null)}
      onConfirm={() => {
        setRemovedWeeks(ids => [...ids, pendingDelete.id])
        setPendingDelete(null)
      }} />}
    {editingExercise && <WorkoutExerciseDialog exercise={editingExercise.exercise} index={editingExercise.index}
      adding={editingExercise.adding} onCancel={closeExercise}
      onApply={() => applyExercise()} onRemove={() => applyExercise(true)}
      onChange={(key, value) => setEditingExercise(current => ({ ...current, exercise: { ...current.exercise, [key]: value } }))}
      nameSearch={{
        active: catalogOpen,
        id: catalogId + '-name',
        query,
        results: catalogResults,
        open: openCatalog,
        filter: filterCatalog,
        dismiss: () => setCatalogOpen(false)
      }} />}
  </section>

  const Container = guided ? 'section' : 'dialog'
  const workoutClass = guided ? 'guided-workout-page' : 'workout-dialog'
  return <Container ref={dialog} className={workoutClass} aria-labelledby="workout-title"
    onCancel={Container === 'dialog' ? event => { event.preventDefault(); onClose() } : undefined}>
    {guided ? <PageTitle id="workout-title" gym={gym}>{t("Rutina del día")}</PageTitle> : <h2 id="workout-title">{t("Mi plan de entrenamiento")}</h2>}
    {loading && <LoadingSkeleton label={t("Cargando plan…")} />}
    {error && <p className="error" role="alert">{t(error)}</p>}
    {guided && scheduledDate && <p className="workout-schedule-alert" role="alert">
      {t("Esta rutina está programada para otro día.")}{' '}
      <time dateTime={scheduledDate}>{new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })
        .format(new Date(scheduledDate + 'T00:00:00Z'))}</time>
    </p>}
    {loaded && !guided && weeks.length > 0 && <div className="workout-weeks">
      <label>{t("Semana")}<select value={weekId ?? ''} onChange={event => selectWeek(event.target.value)}>
        {weeks.map((week, index) => <option key={week._id} value={week._id}>
          {t("Semana")} {index + 1}{' · ' + weekDate(week.start) + t(" al ") + weekDate(week.end)}
          {week._id === currentWeekId ? t(" · Actual") : ''}
        </option>)}
      </select></label>
    </div>}
    {loaded && (exercises.length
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
    {!guided && <div className="actions"><button className="secondary" onClick={onClose}>{t("Cerrar")}</button></div>}
  </Container>
}
