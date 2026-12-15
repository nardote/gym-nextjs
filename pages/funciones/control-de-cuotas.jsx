import PublicHeader from '../../public-header.jsx'
import PublicFooter from '../../public-footer.jsx'
import Head from 'next/head'
import BrandMark from '../../brand-mark.jsx'
import { centerSignupUrl } from '../../center-routes.js'
import { useLanguage } from '../../language.jsx'
import { membershipFeesPath } from '../../public-routes.js'
import { getHomeUrl } from '../../site-url.js'

const title = 'Control de cuotas para gimnasios | Gimancio'
const description = 'Registrá pagos de tus socios, consultá vencimientos y revisá el historial de cada membresía con Gimancio.'

const expiryImage = membershipFeesPath + '/vencimientos.webp'

const steps = [
  {
    heading: 'Registrar un pago',
    body: 'Abrí la ficha del socio y elegí Registrar pago. Seleccioná la membresía, revisá el importe y las fechas que cubre el pago, y guardalo.',
    image: 'registrar-pago.webp',
    height: 797,
    alt: 'Formulario Registrar pago de Gimancio con una membresía mensual, un período de cobertura y un importe en pesos argentinos.'
  },
  {
    heading: 'Revisar el historial',
    body: 'Entrá al historial de pagos del socio para consultar cuánto pagó y qué período cubrió cada registro.',
    image: 'historial.webp',
    height: 472,
    alt: 'Historial de Gimancio con dos pagos, sus importes, períodos cubiertos y fechas de registro.'
  }
]

export function getStaticProps() {
  const homeUrl = getHomeUrl()
  return { props: { canonical: homeUrl ? new URL(membershipFeesPath, homeUrl).href : null } }
}

export default function MembershipFees({ canonical }) {
  const { t, language } = useLanguage()

  return <div className="public-home">
    <Head>
      <title>{t(title)}</title>
      <meta name="description" content={t(description)} />
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Gimancio" />
      <meta property="og:locale" content={language === 'en' ? 'en_US' : 'es_AR'} />
      <meta property="og:title" content={t(title)} />
      <meta property="og:description" content={t(description)} />
      {canonical && <meta property="og:url" content={canonical} />}
    </Head>
    <PublicHeader>
      <div className="home-shell home-nav">
        <a className="home-brand" href="/"><BrandMark slogan={t('Gestión sin fricción')} /></a>
        <nav aria-label={t('Navegación principal')}>
          <a href="/#funciones">{t('Características')}</a>
          <a href="/#plan">{t('Plan gratuito')}</a>
          <a href="/blog">Blog</a>
        </nav>
        <a className="home-login" href="/login">{t('Iniciar sesión')}</a>
      </div>
    </PublicHeader>
    <main className="home-shell membership-fees">
      <section className="home-hero" aria-labelledby="membership-fees-title">
        <div className="home-intro">
          <h1 id="membership-fees-title">{t('Control de cuotas para gimnasios')}</h1>
          <p className="home-lead">{t(description)}</p>
          <div className="home-actions">
            <a className="home-button" href={centerSignupUrl}>{t('Registrá tu gimnasio')}</a>
          </div>
          <p className="home-note">{t('Gratis para hasta 20 socios o clientes.')}</p>
        </div>
        <figure className="membership-fees-preview">
          <a href={expiryImage}>
            <img className="home-illustration" src={expiryImage} width="840" height="478" fetchPriority="high"
              alt={t('Ficha del socio en Gimancio con una membresía mensual por vencer y la fecha de fin del período.')} />
          </a>
          <figcaption>{t('Vencimiento de una membresía en Gimancio. Capturas con datos ficticios.')}</figcaption>
        </figure>
      </section>
      <section className="home-features" aria-labelledby="membership-fees-steps">
        <h2 id="membership-fees-steps">{t('Cómo gestionar las cuotas de tus socios')}</h2>
        <ul>{steps.map(({ heading, body, image, height, alt }) => <li key={heading}>
          <div>
            <h3>{t(heading)}</h3>
            <p>{t(body)}</p>
          </div>
          <a href={membershipFeesPath + '/' + image}>
            <img className="home-illustration" src={membershipFeesPath + '/' + image}
              width="840" height={height} loading="lazy" alt={t(alt)} />
          </a>
        </li>)}</ul>
      </section>
    </main>
    <PublicFooter />
  </div>
}
