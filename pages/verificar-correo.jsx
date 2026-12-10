import { LoadingSkeleton } from '../loading-skeleton.jsx'
import { useEffect, useState } from 'react'
import BrandMark, { PageTitle } from '../brand-mark.jsx'
import { useLanguage } from '../language.jsx'
import PublicFooter from '../public-footer.jsx'
import PageHelp from '../page-help.jsx'

export default function VerifyEmail() {
  const { t } = useLanguage()
  const [token, setToken] = useState(null)
  const [status, setStatus] = useState('')

  useEffect(() => { setToken(window.location.hash.slice(1)) }, [])

  async function verify() {
    setStatus('busy')
    try {
      const response = await fetch('/api/email/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token })
      })
      if (response.ok) {
        window.history.replaceState(null, '', window.location.pathname)
        setStatus('verified')
      } else {
        setStatus(response.status === 400 ? 'invalid' : 'failed')
      }
    } catch {
      setStatus('failed')
    }
  }

  return <>
    <header><div className="bar">
      <a className="brand" href="/"><BrandMark slogan={t('Gestión sin fricción')} /></a>
      <div className="header-actions"><PageHelp page="verificar-correo" /></div>
    </div></header>
    <main className="entry">
      <section className="card login">
        <PageTitle>{t("Verificar correo")}</PageTitle>
        {(token === null || status === 'busy') && <LoadingSkeleton label={t("Cargando…")} />}
        {(token === '' || status === 'invalid') && <p role="alert">{t("El enlace de verificación venció o ya fue usado.")}</p>}
        {status === 'failed' && <p role="alert">{t("No se pudo verificar el correo. Volvé a intentarlo.")}</p>}
        {status === 'verified' && <p role="status">{t("Tu correo quedó verificado.")}</p>}
        {token && status !== 'verified' && status !== 'invalid' && <button className="verify-email-button" type="button"
          disabled={status === 'busy'} onClick={verify}>{t("Verificar correo")}</button>}
        <p><a className="nav-link" href="/panel">{t("Ir al panel")}</a></p>
      </section>
    </main>
    <PublicFooter />
  </>
}
