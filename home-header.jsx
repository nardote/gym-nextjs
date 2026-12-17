import { centerSignupUrl } from './center-routes.js'
import BrandMark from './brand-mark.jsx'
import { useLanguage } from './language.jsx'
import PageHelp from './page-help.jsx'
import PublicHeader from './public-header.jsx'

export default function HomeHeader({ page = 'home' }) {
  const { t, language } = useLanguage()
  const homeAnchor = page === 'home' ? '' : '/'

  return <PublicHeader>
    <div className="home-shell home-nav" lang={language === 'en' ? 'en' : 'es-AR'}>
      <a className="home-brand" href="/">
        <BrandMark slogan={t('Gestión sin fricción')} />
      </a>
      <nav aria-label={t('Navegación principal')}>
        <a href={homeAnchor + '#funciones'}>{t('Características')}</a>
        <a href={homeAnchor + '#plan'}>{t('Plan gratuito')}</a>
        <a href="/blog">Blog</a>
      </nav>
      <div className="header-actions">
        <a className="signup-link" href={centerSignupUrl}>{t('Crear cuenta')}</a>
        <a className="home-login" href="/login">{t('Iniciar sesión')}</a>
        <PageHelp page={page} />
      </div>
    </div>
  </PublicHeader>
}
