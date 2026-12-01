import Head from 'next/head'
import { useLanguage } from '../language.jsx'

const signupUrl = '/login?registro=1'
const features = [
  ['Socios y vencimientos', 'Encontrá a cada socio y consultá qué membresías están vigentes o por vencer.', 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8-8a4 4 0 0 1 0 8'],
  ['Pagos y membresías', 'Registrá pagos, organizá las opciones de cobro y consultá el historial de cada socio.', 'M3 5h18v14H3zM3 10h18M7 15h4'],
  ['Rutinas de entrenamiento', 'Armá planes por semana para que cada socio pueda seguir su rutina desde el celular.', 'M3 9v6m3-8v10m12-10v10m3-8v6M6 12h12']
]

export default function Home() {
  const { t } = useLanguage()
  return <div className="public-home">
    <Head>
      <title>{t('Gimancio | Gestión para gimnasios')}</title>
      <meta name="description" content={t('Gestioná socios, vencimientos, pagos y rutinas de tu gimnasio en un solo lugar.')} />
    </Head>
    <header>
      <div className="home-shell home-nav">
        <a className="home-brand" href="/">
          <span aria-hidden="true"><i /><i /><i /></span>Gimancio
        </a>
        <nav aria-label={t('Navegación principal')}>
          <a href="#funciones">{t('Funciones')}</a>
          <a href="#plan">{t('Plan gratuito')}</a>
        </nav>
        <a className="home-login" href="/login">{t('Iniciar sesión')}</a>
      </div>
    </header>
    <main className="home-shell">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-intro">
          <p className="home-kicker">{t('Software para gimnasios')}</p>
          <h1 id="home-title">{t('Hacé crecer')} <span>{t('tu gimnasio.')}</span></h1>
          <p className="home-lead">{t('Controlá vencimientos, registrá pagos y asigná rutinas desde un solo lugar.')}</p>
          <div className="home-actions">
            <a className="home-button" href={signupUrl}>{t('Creá tu gimnasio gratis')}</a>
            <a className="home-secondary" href="#funciones">{t('Ver funciones')}</a>
          </div>
          <p className="home-note">{t('Plan gratuito para hasta 20 socios.')}</p>
        </div>
        <img className="home-athlete" src="/home/fuerza.webp" width="1400" height="933"
          alt={t('Deportista preparándose para levantar una barra en el gimnasio')} fetchPriority="high" />
      </section>

      <section id="funciones" className="home-features" aria-labelledby="home-features-title">
        <p className="home-kicker">{t('Gestión diaria')}</p>
        <h2 id="home-features-title">{t('Todo lo que mueve tu gimnasio.')}</h2>
        <ul>{features.map(([title, description, path]) => <li key={title}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
          <h3>{t(title)}</h3>
          <p>{t(description)}</p>
        </li>)}</ul>
      </section>

      <section className="home-training" aria-labelledby="home-training-title">
        <img src="/home/rutina.webp" width="900" height="600" loading="lazy"
          alt={t('Deportista entrenando hombros con mancuernas')} />
        <div>
          <p className="home-kicker">{t('Experiencia del socio')}</p>
          <h2 id="home-training-title">{t('La rutina va con tus socios.')}</h2>
          <p className="home-lead">{t('Asigná planes semanales con ejercicios, series y cargas. Cada socio puede consultar su membresía y seguir la rutina del día paso a paso desde el celular.')}</p>
        </div>
      </section>

      <section id="plan" className="home-offer" aria-labelledby="home-offer-title">
        <div>
          <h2 id="home-offer-title">{t('Empezá con tu primer grupo.')}</h2>
          <p>{t('Usá Gimancio gratis con hasta 20 socios y ampliá el cupo cuando tu gimnasio crezca.')}</p>
        </div>
        <a className="home-button" href={signupUrl}>{t('Creá tu gimnasio gratis')}</a>
      </section>
    </main>
    <footer className="home-shell home-footer">
      <span>Gimancio</span>
      <a href="/login">{t('Acceso para socios y equipo')}</a>
    </footer>
  </div>
}
