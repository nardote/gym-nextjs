import { softwareSchema, jsonLd } from '../structured-data.js'
import PublicHeader from '../public-header.jsx'
import PublicFooter from '../public-footer.jsx'
import Head from 'next/head'
import BrandMark from '../brand-mark.jsx'
import { centerSignupUrl } from '../center-routes.js'
import { useLanguage } from '../language.jsx'
import { gymSoftwarePath } from '../public-routes.js'
import { getHomeUrl } from '../site-url.js'

const title = 'Software de gestión para gimnasios en Argentina | Gimancio'
const description = 'Consultá el estado de las cuotas, organizá clases con cupos y asigná rutinas con ejercicios explicados en Gimancio.'

function Preview({ image, width = 1112, height, question, answer, primary = false }) {
  const { t } = useLanguage()
  const src = gymSoftwarePath + '/' + image + '.webp'
  return <section className="software-preview">
    <h2>{t(question)}</h2>
    <p>{t(answer)}</p>
    <img src={src} width={width} height={height} loading={primary ? 'eager' : 'lazy'}
      alt={t(question) + ' ' + t(answer)} />
  </section>
}

export function getStaticProps() {
  const homeUrl = getHomeUrl()
  return { props: { canonical: homeUrl ? new URL(gymSoftwarePath, homeUrl).href : null } }
}

export default function GymSoftware({ canonical }) {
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
      {canonical && <meta property="og:image" content={new URL('/compartir/software.jpg', canonical).href} />}
      <meta property="og:image:alt" content={t(title)} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(softwareSchema({
        url: canonical, title, description, language, t, landing: true,
        image: canonical && canonical + '/cuotas.webp'
      }))} />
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
    <main className="home-shell gym-software">
      <div className="home-hero">
        <div className="home-intro">
          <p className="home-kicker">{t('Software para gimnasios')}</p>
          <h1>{t('Gestioná socios, cuotas y clases de tu gimnasio en un solo lugar.')}</h1>
          <div className="home-actions">
            <a className="home-button" href={centerSignupUrl}>{t('Empezá gratis con hasta 20 socios')}</a>
          </div>
          <p className="home-note">{t('Las tres capturas muestran datos ficticios.')}</p>
        </div>
        <Preview primary image="cuotas" height={691} question="¿Quién debe la cuota?"
          answer="Lucía Ríos tiene la cuota vencida. La de Nicolás Paz está vigente y la de Ana Luna está por vencer." />
      </div>
      <div className="software-examples">
        <Preview image="agenda" height={959} question="¿Cuántos lugares quedan?"
          answer="Para Funcional del lunes quedan 3 lugares a las 18 y uno a las 19. Cada socio puede elegir su horario y reservar." />
        <Preview image="rutina-del-dia" width={1020} height={1420} question="¿Qué rutina tiene asignada este socio?"
          answer="Nicolás empieza su rutina del día con 3 series de 10 medias sentadillas. La ilustración le muestra el movimiento y el temporizador marca los 45 segundos de cada serie." />
      </div>
    </main>
    <PublicFooter />
  </div>
}
