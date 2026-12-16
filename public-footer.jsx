import { centerSignupUrl } from './center-routes.js'
import { gymSoftwarePath, membershipFeesPath } from './public-routes.js'
import { useLanguage } from './language.jsx'

export default function PublicFooter() {
  const { t, language, changeLanguage } = useLanguage()

  return <footer className="home-shell home-footer">
    <nav aria-label="Gimancio">
      <a href="/">{t('Inicio')}</a>
      <a href={gymSoftwarePath}>{t('Software para gimnasios')}</a>
      <a href="/#funciones">{t('Ver funciones')}</a>
      <a href={membershipFeesPath}>{t('Control de cuotas')}</a>
      <a href="/blog">Blog</a>
    </nav>
    <nav aria-label={t('Cuenta')}>
      <a href={centerSignupUrl}>{t('Crear cuenta para centro de entrenamiento')}</a>
      <a href="/crear-cuenta-socio">{t('Crear cuenta para socios')}</a>
      <a href="/login">{t('Iniciar sesión')}</a>
    </nav>
    <label>
      <select className="public-language-select" aria-label={t('Idioma de la interfaz')}
        lang={language === 'en' ? 'en' : 'es-AR'} value={language}
        onChange={event => changeLanguage(event.target.value)}>
        <option value="es" lang="es">Español</option>
        <option value="en" lang="en">English</option>
      </select>
    </label>
  </footer>
}
