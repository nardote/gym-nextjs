import { useId, useRef } from 'react'
import { useLanguage } from './language.jsx'

export default function MemberSearch({ label, query, onQueryChange, isSearching, hasMembers,
  resultCount, status = '', onStatusChange, statuses = [], children }) {
  const { t } = useLanguage()
  const inputRef = useRef(null)
  const hintId = useId()
  const showResults = resultCount > 0
  const showRecent = showResults && !isSearching
  const state = !hasMembers ? 'empty' : !isSearching && status ? 'filtered-empty' : 'no-results'
  const instructions = t('Ingresá al menos dos caracteres del nombre, correo o documento.')
  const [title, message] = {
    empty: [t('Todavía no hay socios para buscar'), t('Los socios vinculados a este centro de entrenamiento van a aparecer en los resultados.')],
    'filtered-empty': [t('No hay socios con este estado.'), t('Probá buscar en todos los estados.')],
    'no-results': [t('No se encontraron socios.'), status
      ? t('Probá otro nombre, correo o documento, o buscá en todos los estados.')
      : t('Probá con otro nombre, correo o documento.')]
  }[state]

  function reset() {
    onQueryChange('')
    if (status) onStatusChange?.('')
    inputRef.current?.focus()
  }

  return <div className="member-search">
    <div className="card filters" role="search">
      <label>{label}<input ref={inputRef} type="search" placeholder={t('Nombre, correo o documento')}
        value={query} aria-describedby={hintId} onChange={event => onQueryChange(event.target.value)} /></label>
      {onStatusChange && <label>{t('Estado')}<select value={status} onChange={event => onStatusChange(event.target.value)}>
        <option value="">{t('Todos los estados')}</option>
        {statuses.map(value => <option key={value} value={value}>{t(value)}</option>)}
      </select></label>}
    </div>
    <p className="member-search-sr-only" id={hintId}>{instructions}</p>
    {showRecent ? <>
      <h2 className="member-search-recent">{t('Últimos socios agregados')}</h2>
      {query.trim() && <p className="muted member-search-count" role="status">{t('Falta un carácter para buscar')}</p>}
    </> : <div role="status" className={showResults ? 'muted member-search-count' : 'card member-search-empty'}>
      {showResults
        ? (resultCount === 1 ? t('1 socio encontrado') : t('{count} socios encontrados').replace('{count}', resultCount))
        : <>
          <span className="member-search-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 4 4" />
            </svg>
          </span>
          <div>
            <h2>{title}</h2>
            <p className="muted">{message}</p>
          </div>
        </>}
    </div>}
    {!showResults && hasMembers && <button type="button" className="secondary" onClick={reset}>{t('Limpiar búsqueda')}</button>}
    {showResults && children}
  </div>
}
