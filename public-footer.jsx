import { useLanguage } from './language.jsx'

export default function PublicFooter({ children }) {
  const { t, language, changeLanguage } = useLanguage()

  return <footer className="home-shell home-footer">
    {children}
    <select className="public-language-select" aria-label={t('Idioma de la interfaz')}
      lang={language === 'en' ? 'en' : 'es-AR'} value={language}
      onChange={event => changeLanguage(event.target.value)}>
      <option value="es" lang="es">Español</option>
      <option value="en" lang="en">English</option>
    </select>
  </footer>
}
