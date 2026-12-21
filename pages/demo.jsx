import Head from 'next/head'
import { demoSignupClick, recordDemoStep } from '../demo-usage.js'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import HomeHeader from '../home-header.jsx'
import PublicFooter from '../public-footer.jsx'
import { useLanguage } from '../language.jsx'
import { centerSignupUrl } from '../center-routes.js'
import { getHomeUrl } from '../site-url.js'
import styles from '../demo.module.css'

import { ClassAgenda, PaymentPage } from '../app.jsx'
import { TemplateNameForm } from '../workout-templates.jsx'
import { ValidatedForm } from '../form-validation.jsx'
import ExercisePicker from '../exercise-picker.jsx'
import { localizedCatalog, ExerciseFields, FirstWeek, WorkoutWeekColumn, WorkoutSummary, TemplatePicker } from '../workout.jsx'

const gym = { _id: 'demo', name: 'Club Norte', currency: 'ARS' }
const client = { payments: [] }
const coverages = [1, 3].map(months => ({
  _id: String(months), name: months === 1 ? 'Mensual' : 'Trimestral', kind: 'membresia',
  active: true, months, price_currency: 'ARS', price_minor: months * 2500000
}))
const emptyExercise = { name: '', days: [], sets: '', reps: '', weight: '0', instructions: {} }
const classes = ['08', '18'].map((hour, index) => ({
  date: '2027-03-02', start: hour + ':00', end: index ? '19:00' : '09:00', availableSpots: index ? 1 : 4
}))

async function demoAgenda(path, reservation) {
  if (reservation) return { availableSpots: classes.find(item => item.start === reservation.start).availableSpots - 1 }
  return { activity: { name: 'Funcional', classPeriod: 'week' }, from: '2027-03-01', to: '2027-03-07', classes }
}

function getScenes(en) {
  return [
    {
      guide: en ? 'Lola · Reception' : 'Lola · Recepción',
      image: 'lola',
      steps: {
        coverage: en ? 'Hi, I’m Lola! Open the payment options and pick a membership for Juli.' : '¡Hola! Soy Lola. Hacé clic en «Opción de pago» y elegí la membresía de Juli.',
        save: en ? 'Check the start date, end date and amount. Edit any of them, then tap “Save payment”.' : 'Revisá la fecha de inicio, la fecha de fin y el importe. Podés cambiar los tres. Cuando esté todo listo, tocá «Guardar pago».'
      },
      result: en ? 'Payment recorded! Let’s build a workout for Juli with Nico.' : '¡Pago registrado! Vamos a armar una rutina para Juli con Nico.'
    },
    {
      guide: en ? 'Nico · Coach' : 'Nico · Entrenador',
      image: 'nico',
      steps: {
        name: en ? 'I’m Nico! Let’s build Juli’s workout from scratch. Name the template, for example “Strength”, then tap Continue.' : '¡Soy Nico! Vamos a armar una rutina para Juli desde cero. Poné un nombre a la plantilla, por ejemplo «Fuerza», y tocá «Continuar».',
        week: en ? 'A template is organized by week. Tap “Add week” to create the first one.' : 'La plantilla se organiza por semanas. Tocá «Agregar semana» para crear la primera.',
        add: en ? 'Week 1 is empty. Tap “Add exercise” to start.' : 'La semana 1 está vacía. Tocá «Agregar ejercicio» para cargar el primero.',
        exercise: en ? 'Tap a muscle on the front or back view, then pick an exercise from the list. You can also search by name.' : 'Tocá un músculo en la vista de frente o de espalda. Después elegí un ejercicio de la lista. También podés buscarlo por nombre.',
        days: en ? 'Pick a day to unlock sets and reps. For every day, leave all days unchecked and tap Continue.' : 'Marcá un día para habilitar las series y repeticiones. Si es para todos los días, tocá «Continuar» sin marcar ninguno.',
        details: en ? 'Enter sets and reps, for example 3 sets of 10. Adjust the weight or add notes, then tap “Add exercise”.' : 'Completá las series y repeticiones, por ejemplo 3 series de 10. Podés ajustar el peso y agregar indicaciones. Tocá «Agregar ejercicio» para guardarlo.',
        review: en ? 'Review your week. Add another exercise or tap Continue to open Juli’s profile.' : 'Revisá la semana. Podés agregar otro ejercicio o tocar «Continuar» para ir a la ficha de Juli.',
        open: en ? 'Now we’re in Juli’s profile. Tap “Assign template”.' : 'Ya estamos en la ficha de Juli. Tocá «Asignar plantilla».',
        template: en ? 'Choose the template you just created.' : 'Abrí la lista y elegí la plantilla que acabás de crear.',
        assign: en ? 'Tap “Assign to member” to give Juli her own copy.' : 'Tocá «Asignar al socio». Así Juli recibe una copia que puedo adaptar sin cambiar la plantilla original.'
      },
      result: en ? 'Juli has her own copy. Let’s join her as she books a class.' : 'Juli ya tiene su propia copia. Acompañala a reservar una clase.'
    },
    {
      guide: en ? 'Juli · Member' : 'Juli · Socia',
      image: 'juli',
      steps: {
        slot: en ? 'I’m Juli! Tap the 6 pm class to book the last available spot.' : '¡Soy Juli! Tocá la clase de las 18 para reservar el último lugar disponible.'
      },
      result: en ? 'See you Tuesday! My spot is booked.' : '¡Nos vemos el martes! Ya tengo mi lugar reservado.'
    },
    {
      guide: 'Lola · Gimancio',
      image: 'lola',
      steps: {
        signup: en ? 'You’re ready to get started for free! Tap “Create account” to register your training center.' : '¡Ya podés empezar gratis! Tocá «Crear cuenta» para registrar tu centro de entrenamiento en Gimancio.'
      }
    }
  ]
}

export default function Demo() {
  const { language, t } = useLanguage()
  const en = language === 'en'
  const scenes = getScenes(en)
  const [index, setIndex] = useState(0)
  const [summary, setSummary] = useState('')
  const [buildStep, setBuildStep] = useState('name')
  const [planName, setPlanName] = useState('')
  const [rows, setRows] = useState([])
  const [catalog, setCatalog] = useState(null)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [exercise, setExercise] = useState(emptyExercise)
  const [assignedPlan, setAssignedPlan] = useState(null)
  const plan = { _id: 'demo-plan', name: planName, weeks: 1, exercises: rows }
  const [assignment, setAssignment] = useState('')
  const [paymentStep, setPaymentStep] = useState('coverage')
  const [pickerOpen, setPickerOpen] = useState(false)
  const panel = useRef(null)
  const scene = scenes[index]
  const done = Boolean(summary)
  const finished = index === scenes.length - 1

  const workoutStep = buildStep || (!pickerOpen ? 'open' : assignment ? 'assign' : 'template')
  const step = done ? 'complete' : [paymentStep, workoutStep, 'slot', 'signup'][index]
  const sequence = Object.keys(scene.steps)
  const reached = useRef(new Set())
  useEffect(() => {
    recordDemoStep(reached.current, index, step)
  }, [index, step])

  const exit = <a className={styles.exit} href="/"><span aria-hidden="true">×</span>{en ? 'Exit demo' : 'Salir de la demo'}</a>

  useEffect(() => {
    if (index !== 1 || catalog) return
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/demo/ejercicios.json', { credentials: 'omit', signal: controller.signal })
        if (!response.ok) throw new Error()
        const items = localizedCatalog((await response.json()).map((name, id) => ({ _id: String(id), name: { es: name } })))
        if (!items.length) throw new Error()
        setCatalog(items)
      } catch {
        if (!controller.signal.aborted) setCatalog([])
      }
    }
    load()
    return () => controller.abort()
  }, [index, catalog])

  function closeCatalog() {
    setCatalogOpen(false)
    if (step === 'exercise') setBuildStep(rows.length ? 'review' : 'add')
    if (!catalog?.length) setCatalog(null)
  }

  useLayoutEffect(() => {
    const container = panel.current
    const guide = container.previousElementSibling
    const selector = {
      coverage: 'select', save: 'form input, form button',
      name: 'form input, form button', week: '.empty-templates button', add: '.template-text-button',
      exercise: 'dialog', days: '.workout-days input, .workout-exercise-name input, form > button',
      details: '.workout-days input, .workout-numbers input, textarea, form > button',
      review: '.template-text-button:not(:disabled), .home-button',
      open: 'summary', template: 'select', assign: 'details button',
      slot: 'li:last-child button', complete: '.home-button', signup: '.home-button'
    }[step]

    // Use one set of targets for the spotlight, keyboard navigation and scrolling.
    function updateTargets() {
      const modal = container.querySelector('dialog[open]')
      for (const control of container.querySelectorAll('button, input, textarea, select, summary, a')) {
        const active = modal ? modal.contains(control) : control.matches(selector)
        control.inert = !active
        control.toggleAttribute('data-spotlight', active && !catalogOpen && !control.matches('a[href="/"]'))
      }
    }
    updateTargets()
    const changes = new MutationObserver(updateTargets)
    changes.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] })

    function frameStep() {
      const target = container.querySelector(step === 'save' ? 'form button' : selector)
      if (!target || container.querySelector('dialog[open]')) return
      const stacked = window.innerWidth <= 760
      const bounds = target.getBoundingClientRect()
      const top = stacked ? guide.offsetHeight + 18 : 18
      const bottom = window.innerHeight - 18
      if (!stacked && container.parentElement.offsetHeight <= bottom - top) {
        container.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' })
      } else if (bounds.top < top || bounds.bottom > bottom || guide.getBoundingClientRect().bottom > bottom) {
        window.scrollBy({ top: bounds.top + bounds.height / 2 - (top + bottom) / 2, behavior: 'instant' })
      }
    }
    const observer = new ResizeObserver(frameStep)
    observer.observe(container)
    observer.observe(guide)
    return () => { observer.disconnect(); changes.disconnect() }
  }, [step, catalogOpen])

  function goTo(next) {
    setBuildStep('name')
    setPlanName('')
    setRows([])
    setExercise(emptyExercise)
    setAssignedPlan(null)
    setPickerOpen(false)
    setPaymentStep('coverage')
    setIndex(next)
    setAssignment('')
    setSummary('')
  }

  function saveExercise(event) {
    event.preventDefault()
    if (step === 'days') {
      setBuildStep('details')
    } else {
      setRows([...rows, {
        ...exercise, name: exercise.name.trim(), rowId: rows.length,
        weight: Number(exercise.weight.replace(',', '.')),
        durationSeconds: exercise.durationSeconds || undefined
      }])
      setBuildStep('review')
    }
  }

  const home = getHomeUrl()

  return <div className="public-home">
    <Head>
      <title>{en ? 'Interactive demo | Gimancio' : 'Demo interactiva | Gimancio'}</title>
      <meta name="description" content={en ? 'Try membership payments, workouts and class bookings without signing up.' : 'Probá cómo registrar cuotas, asignar rutinas y reservar clases en Gimancio sin crear una cuenta.'} />
      {home && <link rel="canonical" href={home + 'demo'} />}
    </Head>
    <div inert><HomeHeader page="demo" /></div>
    {exit}
    <main className={'home-shell ' + styles.demo}>
      <p className="home-kicker">{en ? 'Interactive demo' : 'Demo interactiva'} · {index + 1} / {scenes.length}</p>
      <h1>{en ? 'A day at the gym' : 'Un día en el gimnasio'}</h1>
      <div className={styles.stage}>
        <div className={styles.guide}>
          <img src={'/demo/' + scene.image + '.webp'} alt="" width="600" height="600" />
          <div className={styles.speech} aria-live="polite" aria-atomic="true">
            <strong>{scene.guide}</strong>
            {finished && <small>{en ? 'Final step' : 'Último paso'} · {scenes.length} / {scenes.length}</small>}
            {!done && !finished && <small>{en ? 'Step' : 'Paso'} {sequence.indexOf(step) + 1} / {index === 2 ? 2 : sequence.length}</small>}
            <p>{done ? scene.result : scene.steps[step]}</p>
            {done && <p className={styles.summary}>✓ {summary}</p>}
            {finished && <button onClick={() => goTo(0)}>{en ? 'Restart demo' : 'Reiniciar demo'}</button>}
          </div>
        </div>
        <section className={styles.panel} ref={panel} data-step={step}
          onSubmitCapture={event => {
            if (index === 0 && step !== 'save') {
              event.preventDefault()
              event.stopPropagation()
            }
          }}
          onChange={event => {
            if (event.target.name === 'coverageId') setPaymentStep(event.target.value ? 'save' : 'coverage')
          }}>
          {(index === 0 || (index === 1 && !buildStep)) && <p className="muted">Juli Díaz · Club Norte</p>}
          {index === 0 && !done && <PaymentPage client={client} gym={gym} today="2027-03-01" coverages={coverages}
            onSave={({ amount, start, end }) => setSummary('ARS ' + amount + ' · ' + [start, end].map(date => date.split('-').reverse().join('/')).join(' – '))} />}
          {index === 1 && buildStep && <section className="template-editor">
            <h2>{step === 'name' ? t('Crear plantilla') : planName}</h2>
            {step === 'name' && <TemplateNameForm create={event => {
              event.preventDefault()
              const name = new FormData(event.currentTarget).get('name').trim()
              if (!name) {
                event.currentTarget.reset()
                event.currentTarget.reportValidity()
                return
              }
              setPlanName(name)
              setBuildStep('week')
            }} />}
            {step === 'week' && <FirstWeek addWeek={() => setBuildStep('add')} />}
            {['add', 'review'].includes(step) && <WorkoutWeekColumn preview number={1} week={plan} rows={rows}
              onAdd={() => { setExercise(emptyExercise); setBuildStep('exercise'); setCatalogOpen(true) }} />}
            {catalogOpen && <ExercisePicker catalog={catalog ?? []} loading={!catalog} error={catalog?.length === 0}
              guide={<>{exit}<div className={styles.dialogGuide}>
                <img src="/demo/nico.webp" width="160" height="160" alt="" />
                <div><strong>{scene.guide} · {en ? 'Step' : 'Paso'} {sequence.indexOf('exercise') + 1} / {sequence.length}</strong>
                  <p>{scene.steps.exercise}</p>
                </div>
              </div></>}
              onDismiss={closeCatalog}
              onSelect={({ name, sourceUrl, imageUrl, imageStorageUrl, instructions }) => {
                setExercise(current => ({ ...current, name, sourceUrl, imageUrl, imageStorageUrl, instructions: instructions ?? {} }))
                setCatalogOpen(false)
                setBuildStep('days')
              }} />}
            {['days', 'details'].includes(step) && <ValidatedForm onSubmit={saveExercise}>
              <h3>{t('Agregar ejercicio')}</h3>
              <ExerciseFields openPicker={() => setCatalogOpen(true)} pendingDetails={step !== 'details'} index={rows.length} exercise={exercise}
                onChange={(key, value) => {
                  setExercise(current => ({ ...current, [key]: value }))
                  if (step === 'days' && key === 'days' && value.length) setBuildStep('details')
                }} />
              <button>{t(step === 'details' ? 'Agregar ejercicio' : 'Continuar')}</button>
            </ValidatedForm>}
            {step === 'review' && <button className="home-button" onClick={() => setBuildStep(null)}>{t('Continuar')} →</button>}
          </section>}
          {index === 1 && !buildStep && !done && <section className="template-editor">
            <h2>{t('Rutina de entrenamiento')}</h2>
            <TemplatePicker onOpenChange={setPickerOpen} templates={[plan]} assignment={assignment} onSelect={setAssignment}
              assignTemplate={() => {
                setAssignedPlan(structuredClone(plan))
                setSummary(plan.name + ' · Juli Díaz')
              }} />
          </section>}
          {assignedPlan && <div className={styles.assigned}>
            <h2>{assignedPlan.name}</h2>
            <h3>{t('Semana')} 1</h3>
            <WorkoutSummary exercises={assignedPlan.exercises} />
          </div>}
          {index === 2 && <ClassAgenda gym={gym} activityId="funcional" embedded request={demoAgenda}
            reservationGuide={<>{exit}<div className={styles.dialogGuide}>
              <img src="/demo/juli.webp" width="76" height="76" alt="" />
              <div><strong>Juli · {en ? 'Step' : 'Paso'} 2 / 2</strong>
                <p>{en ? 'Check the time and tap “Confirm reservation”. Tap “Cancel” to return to the schedule.' : 'Revisá el horario y tocá «Confirmar reserva». Para volver a la agenda, tocá «Cancelar».'}</p>
              </div>
            </div></>}
            onReservationOpen={() => recordDemoStep(reached.current, index, 'confirm')}
            onReserved={item => setSummary(item.start + ' – ' + item.end)} />}
          {done && <div className={styles.outcome}>
            <button className="home-button" onClick={() => goTo(index + 1)}>{en ? 'Continue' : 'Continuar'} →</button>
          </div>}
          {finished && <div className={styles.outcome}>
            <h2>{en ? 'Start for free' : 'Empezá gratis'}</h2>
            <a className="home-button" href={centerSignupUrl} onClick={demoSignupClick} onAuxClick={demoSignupClick}>{t('Crear cuenta')}</a>
          </div>}
        </section>
      </div>
      <div className={styles.controls}>
        <small>{en ? 'Sample data. No changes are saved.' : 'Datos de ejemplo. No se guarda ningún cambio.'}</small>
      </div>
    </main>
    <div inert><PublicFooter /></div>
  </div>
}
