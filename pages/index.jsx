import PublicHeader from '../public-header.jsx'
import PageHelp from '../page-help.jsx'
import BrandMark from '../brand-mark.jsx'
import Head from 'next/head'
import { useLanguage } from '../language.jsx'
import { getHomeUrl } from '../site-url.js'
import { centerSignupUrl } from '../center-routes.js'

const title = 'Gimancio | Software para centros de entrenamiento y entrenadores personales'
const description = 'Gestioná socios, clientes, pagos y rutinas con Gimancio, el software para centros de entrenamiento y entrenadores personales. Empezá gratis con hasta 20 socios o clientes.'
const imagePath = '/home/gestion-gimnasio.webp'
const imageAlt = 'Ilustración de una administradora consultando la agenda y la lista de socios'
const trainingImagePath = '/home/planificacion-rutinas.webp'
const offerImagePath = '/home/crecimiento-negocio.webp'
const mobileIllustrationSize = '(max-width: 760px) calc(100vw - max(2.5rem, 10vw))'

function imageSrcSet(path, originalWidth, widths) {
  return [...widths.map(width => `${path.slice(0, -5)}-${width}.webp ${width}w`),
    `${path} ${originalWidth}w`].join(', ')
}

const questions = [
  ['¿Qué es Gimancio?', 'Gimancio es una aplicación web de gestión para centros de entrenamiento y entrenadores personales. Permite organizar socios o clientes, consultar vencimientos, registrar pagos y asignar rutinas de entrenamiento.'],
  ['¿Puedo usar Gimancio si soy entrenador personal independiente?', 'Sí. Podés gestionar tus clientes y sus pagos, y asignar un plan semanal a cada persona. Tus clientes pueden abrir su rutina desde el celular.'],
  ['¿Cuánto cuesta empezar con Gimancio?', 'El plan gratuito admite hasta 20 socios o clientes. Podés ampliar el cupo a medida que crezca tu negocio.'],
  ['¿Cómo se registran los pagos?', 'El centro de entrenamiento o el entrenador registra los pagos y puede consultar el historial y los vencimientos de cada cliente.']
]

export function getStaticProps() {
  return { props: { homeUrl: getHomeUrl() } }
}

const features = [
  ['Clientes y vencimientos', 'Consultá qué membresías o servicios están vigentes o por vencer para cada persona.', 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8-8a4 4 0 0 1 0 8'],
  ['Pagos y membresías', 'Registrá pagos y consultá el historial de cada socio o cliente.', 'M3 5h18v14H3zM3 10h18M7 15h4'],
  ['Rutinas de entrenamiento', 'Armá planes semanales para que cada persona pueda seguir su rutina desde el celular.', 'M3 9v6m3-8v10m12-10v10m3-8v6M6 12h12'],
  ['Reservas de clases', 'Programá clases con horarios y cupos. Tus socios pueden reservar su lugar desde el celular.', 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5']
]

export default function Home({ homeUrl }) {
  const { t, language } = useLanguage()
  const previewImage = homeUrl ? new URL(imagePath, homeUrl).href : undefined
  const application = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Gimancio',
    description: t(description),
    applicationCategory: 'BusinessApplication',
    inLanguage: language === 'en' ? 'en' : 'es-AR',
    audience: { '@type': 'Audience', audienceType: t('Centros de entrenamiento y entrenadores personales') },
    ...(homeUrl && { url: homeUrl, image: previewImage })
  }

  return <div className="public-home">
    <Head>
      <title>{t(title)}</title>
      <meta name="description" content={t(description)} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      {homeUrl && <link rel="canonical" href={homeUrl} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Gimancio" />
      <meta property="og:locale" content={language === 'en' ? 'en_US' : 'es_AR'} />
      <meta property="og:title" content={t(title)} />
      <meta property="og:description" content={t(description)} />
      {homeUrl && <meta property="og:url" content={homeUrl} />}
      {previewImage && <meta property="og:image" content={previewImage} />}
      {previewImage && <meta property="og:image:alt" content={t(imageAlt)} />}
      <meta name="twitter:card" content={previewImage ? 'summary_large_image' : 'summary'} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(application).replace(/</g, '\\u003c')
      }} />
    </Head>
    <PublicHeader>
      <div className="home-shell home-nav">
        <a className="home-brand" href="/">
          <BrandMark slogan={t('Gestión sin fricción')} />
        </a>
        <nav aria-label={t('Navegación principal')}>
          <a href="#funciones">{t('Funciones')}</a>
          <a href="#plan">{t('Plan gratuito')}</a>
          <a href="/blog">Blog</a>
        </nav>
        <div className="header-actions">
          <a className="home-login" href="/login">{t('Iniciar sesión')}</a>
          <PageHelp page="home" />
        </div>
      </div>
    </PublicHeader>
    <main className="home-shell">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-intro">
          <p className="home-kicker">{t('Para centros de entrenamiento y entrenadores personales')}</p>
          <h1 id="home-title">{t('Organizá')} <span>{t('tus entrenamientos.')}</span></h1>
          <p className="home-lead">{t('Gestioná tus socios o clientes, registrá pagos y asigná rutinas desde un solo lugar.')}</p>
          <div className="home-actions">
            <a className="home-button" href={centerSignupUrl}>{t('Empezá gratis')}</a>
            <a className="home-secondary" href="#funciones">{t('Ver funciones')}</a>
          </div>
          <p className="home-note">{t('Gratis para hasta 20 socios o clientes.')}</p>
        </div>
        <img className="home-illustration" src={imagePath} width="1200" height="800"
          srcSet={imageSrcSet(imagePath, 1200, [360, 480, 640, 800, 960])}
          sizes={`${mobileIllustrationSize}, min(46vw, 620px)`}
          alt={t(imageAlt)} fetchPriority="high" />
      </section>

      <section id="funciones" className="home-features" aria-labelledby="home-features-title">
        <p className="home-kicker">{t('Gestión diaria')}</p>
        <h2 id="home-features-title">{t('Todo para tu gestión diaria.')}</h2>
        <ul>{features.map(([title, description, path]) => <li key={title}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
          <h3>{t(title)}</h3>
          <p>{t(description)}</p>
        </li>)}</ul>
      </section>

      <section className="home-training" aria-labelledby="home-training-title">
        <img className="home-illustration" src={trainingImagePath} width="900" height="600" loading="lazy"
          srcSet={imageSrcSet(trainingImagePath, 900, [360, 480, 640, 768])}
          sizes={`${mobileIllustrationSize}, min(40vw, 540px)`}
          alt={t('Ilustración de una entrenadora armando un plan mientras su cliente consulta la rutina')} />
        <div>
          <p className="home-kicker">{t('Entrenamiento personalizado')}</p>
          <h2 id="home-training-title">{t('Cada cliente, con su propia rutina.')}</h2>
          <p className="home-lead">{t('Si trabajás como entrenador personal, asigná a cada cliente un plan con ejercicios, series y cargas. Tus clientes pueden seguir la rutina del día paso a paso desde el celular.')}</p>
        </div>
      </section>

      <section className="home-faq" aria-labelledby="home-faq-title">
        <h2 id="home-faq-title">{t('Preguntas frecuentes')}</h2>
        <dl>{questions.map(([question, answer]) => <div key={question}>
          <dt>{t(question)}</dt>
          <dd>{t(answer)}</dd>
        </div>)}</dl>
      </section>

      <section id="plan" className="home-offer" aria-labelledby="home-offer-title">
        <div>
          <h2 id="home-offer-title">{t('Empezá con tus primeros clientes.')}</h2>
          <p>{t('Usá Gimancio gratis con hasta 20 socios o clientes y ampliá el cupo cuando lo necesites.')}</p>
          <a className="home-button" href={centerSignupUrl}>{t('Empezá gratis')}</a>
        </div>
        <img className="home-offer-image" src={offerImagePath} alt=""
          srcSet={imageSrcSet(offerImagePath, 720, [288, 384, 576])}
          sizes="(max-width: 760px) 18rem, 24rem"
          width="720" height="480" loading="lazy" />
      </section>
    </main>
    <footer className="home-shell home-footer">
      <span>Gimancio</span>
      <a href="/blog">Blog</a>
      <a href="/login">{t('Acceso a tu cuenta')}</a>
    </footer>
  </div>
}
