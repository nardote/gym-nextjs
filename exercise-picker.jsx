import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useLanguage } from './language.jsx'
import { filterExercises } from './exercise-muscles.js'
import styles from './exercise-picker.module.css'

const labels = {
  neck: 'Cuello', traps: 'Trapecios', shoulders: 'Hombros', chest: 'Pectorales',
  biceps: 'Bíceps', triceps: 'Tríceps', forearms: 'Antebrazos', abs: 'Abdominales',
  obliques: 'Oblicuos', back: 'Dorsales y espalda', lumbar: 'Lumbares', glutes: 'Glúteos',
  abductors: 'Abductores', adductors: 'Aductores', quads: 'Cuádriceps',
  hamstrings: 'Isquiotibiales', calves: 'Gemelos'
}

// Each path describes the left half of a paired muscle group.
const common = {
  neck: 'M71 38Q75 43 80 43V58L67 51Z',
  shoulders: 'M52 58Q32 61 34 87Q45 83 51 74L58 60Z',
  forearms: 'M26 115Q16 126 12 156L20 159Q36 135 38 117L32 123Z',
  abductors: 'M51 156Q41 177 44 202L53 183L58 166Z'
}
const front = {
  ...common,
  chest: 'M79 63Q69 58 58 61L47 80Q49 94 64 94Q75 94 79 88Z',
  biceps: 'M34 87L45 80Q49 105 32 119L26 112Z',
  abs: 'M79 96L65 96L65 110L79 111Z M79 112L65 111L65 125H79Z M79 126H65L66 140L79 141Z M79 142L66 141Q69 161 79 170Z',
  obliques: 'M49 91L64 97L64 138L69 160L51 146Q58 124 49 91Z',
  adductors: 'M59 166L79 181Q78 207 71 222Q67 190 59 166Z',
  quads: 'M58 168Q61 176 70 213L72 241Q66 253 61 241Q53 239 49 225L44 203Z',
  calves: 'M51 262L60 264L62 307Q52 298 51 262Z'
}
const rear = {
  ...common,
  traps: 'M80 52L66 49L49 58Q68 64 80 97Z',
  triceps: 'M34 87L46 79Q49 92 38 116L33 121L26 113Z',
  back: 'M49 62Q65 66 79 100L69 127L55 117L45 81Z',
  lumbar: 'M56 119L70 128L79 105V159L51 149Z',
  glutes: 'M51 152Q62 146 79 161V188Q68 201 48 189Q47 171 51 152Z',
  hamstrings: 'M48 191Q63 202 78 191L70 246L63 232L55 249Q45 220 48 191Z',
  calves: 'M54 254L62 246L69 255Q79 278 66 298L61 288L57 300Q46 278 54 254Z'
}
const silhouette = 'M80 4Q62 4 65 26Q62 28 67 34L71 40L68 48L52 56Q32 59 33 87L25 114Q15 125 11 156L4 170L5 186L10 188L16 175L20 172L21 180L24 179L21 159Q35 140 40 116L48 95L55 127L50 153Q39 182 44 209L52 250Q46 275 57 310L57 329L47 344Q46 350 64 348L70 340L68 323L74 282L71 249Q79 208 80 185'

function MuscleMap({ back, group, choose, preview }) {
  const { t } = useLanguage()
  const side = t(back ? 'Espalda' : 'Frente')
  return <div className={styles.figure}>
    <svg viewBox="0 0 160 354" role="group" aria-label={side}>
      {[false, true].map(mirror => <path key={String(mirror)} d={silhouette} fill="#e1e3e8"
        transform={mirror ? 'translate(160 0) scale(-1 1)' : undefined} />)}
      {Object.entries(back ? rear : front).map(([key, path]) =>
        <g key={key} role="button" tabIndex={0} aria-label={t(labels[key])} aria-pressed={group === key}
          onMouseEnter={() => preview(key)} onMouseLeave={() => preview('')}
          onFocus={() => preview(key)} onBlur={() => preview('')}
          onClick={() => choose(key)} onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              choose(key)
            }
          }}>
          <title>{t(labels[key])}</title>
          <path d={path} /><path d={path} transform="translate(160 0) scale(-1 1)" />
        </g>)}
    </svg>
    <span>{side}</span>
  </div>
}

export default function ExercisePicker({ catalog, loading, error, onSelect, onDismiss, guide }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [hover, setHover] = useState('')
  const matches = useMemo(() => filterExercises(catalog, query, group), [catalog, query, group])
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  const map = { group, choose: key => setGroup(group === key ? '' : key), preview: setHover }
  const contents = <>
    <div className={styles.header}>
      <h2 tabIndex={-1} autoFocus>{t('Seleccionar ejercicio')}</h2>
      <button type="button" className="secondary" onClick={onDismiss}>{t('Cancelar')}</button>
    </div>
    <div className={styles.searchFields}>
      <label>{t('Buscar por nombre')}
        <input type="search" placeholder={t('Ej. press de banca')} value={query}
          onChange={event => setQuery(event.target.value)} />
      </label>
      <label>{t('Grupo muscular')}
        <select value={group} onChange={event => setGroup(event.target.value)}>
          <option value="">{t('Todos los músculos')}</option>
          {Object.entries(labels).map(([key,label]) => <option key={key} value={key}>{t(label)}</option>)}
        </select>
      </label>
    </div>
    <div className={styles.body}>
      <div className={styles.anatomy}>
        <strong>{t(labels[hover || group] || 'Tocá un músculo para filtrar')}</strong>
        <div className={styles.figures}><MuscleMap {...map} /><MuscleMap {...map} back /></div>
        <small>{t('Filtro orientativo según el nombre del ejercicio.')}</small>
      </div>
      <div className={styles.results}>
        <span role="status">{loading ? t('Cargando catálogo…') : error ? t('No se pudo cargar el catálogo.') :
          matches.length ? t('Ejercicios encontrados') + ' · ' + matches.length : t('No se encontraron ejercicios.')}</span>
        {!loading && !error && <ExerciseList key={JSON.stringify([group, query])}
          matches={matches} onSelect={onSelect} label={t('Ejercicios encontrados')} />}
      </div>
    </div>
  </>
  return <dialog ref={dialog} data-guided-picker={guide ? true : undefined} className={guide ? undefined : styles.picker} aria-label={t('Seleccionar ejercicio')}
    onCancel={event => { event.preventDefault(); onDismiss() }}>
    {guide}
    {guide ? <div className={'card ' + styles.picker + ' ' + styles.guided}>{contents}</div> : contents}
  </dialog>
}

const ExerciseList = memo(function ExerciseList({ matches, onSelect, label }) {
  return <ul aria-label={label}>
    {matches.map(item => <li key={item._id}>
      <button type="button" onClick={() => onSelect(item)}>{item.name}<span aria-hidden="true">›</span></button>
    </li>)}
  </ul>
})
