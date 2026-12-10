import { LoadingSkeleton } from '../loading-skeleton.jsx'
import Head from 'next/head'
import { useEffect, useState } from 'react'
import BrandMark, { PageTitle } from '../brand-mark.jsx'
import LoadingStatus from '../loading-status.jsx'
import { useLanguage } from '../language.jsx'
import PublicFooter from '../public-footer.jsx'
import { newPasswordHint, newPasswordRules } from '../form-validation.jsx'

const title = 'Recuperar contraseña'

export default function RecoverPassword() {
  const { t } = useLanguage()
  const [token, setToken] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  useEffect(() => { setToken(window.location.hash.slice(1)) }, [])

  async function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const password = fields.get('password')
    if (token && password !== fields.get('confirmPassword')) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setError('')
    setStatus('busy')
    try {
      const response = await fetch(token ? '/api/password/reset' : '/api/password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(token ? { token, password } : { email: fields.get('email') })
      })
      if (response.ok) {
        if (token) window.history.replaceState(null, '', window.location.pathname)
        setStatus('done')
        return
      }
      if (token && response.status === 400) {
        const result = await response.json()
        const message = result.error ?? result.message
        if (message === 'El enlace de recuperación venció o ya fue usado.') {
          setStatus('invalid')
          return
        }
        setError(message || 'No se pudo completar la solicitud. Volvé a intentarlo.')
      } else {
        setError(response.status === 429
          ? 'Demasiadas solicitudes. Volvé a intentar más tarde.'
          : 'No se pudo completar la solicitud. Volvé a intentarlo.')
      }
    } catch {
      setError('No se pudo completar la solicitud. Volvé a intentarlo.')
    }
    setStatus('idle')
  }

  return <>
    <Head><title>{t(title)} | Gimancio</title></Head>
    <header><div className="bar">
      <a className="brand" href="/"><BrandMark slogan={t('Gestión deportiva')} /></a>
    </div></header>
    <main className="entry">
      <section className="card login">
        <PageTitle>{t(token ? 'Elegí una contraseña nueva' : title)}</PageTitle>
        {token === null && <LoadingSkeleton label={t('Cargando…')} layout="form" />}
        {status === 'done' && <p role="status">{t(token
          ? 'Tu contraseña se actualizó. Ya podés iniciar sesión.'
          : 'Si ese correo está asociado a una cuenta con contraseña, vas a recibir un enlace para restablecerla.')}</p>}
        {status === 'invalid' && <>
          <p role="alert">{t('El enlace de recuperación venció o ya fue usado.')}</p>
          <p><a className="nav-link" href="/recuperar-contrasena">{t('Solicitar otro enlace')}</a></p>
        </>}
        {token !== null && (status === 'idle' || status === 'busy') && <form onSubmit={submit}>
          {token ? <>
            <label>{t('Nueva contraseña')}
              <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} {...newPasswordRules} aria-describedby="reset-password-rules" required />
              <small id="reset-password-rules">{t(newPasswordHint)}</small>
            </label>
            <label>{t('Confirmá la contraseña')}
              <input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
            </label>
          </> : <label>{t('Correo electrónico')}
            <input name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>}
          {error && <p role="alert">{t(error)}</p>}
          <button disabled={status === 'busy'}>
            {status === 'busy' ? <LoadingStatus inline>{t('Cargando…')}</LoadingStatus> : t(token ? 'Guardar contraseña' : 'Enviar enlace')}
          </button>
        </form>}
        <p><a className="nav-link" href="/login">{t('Volver al inicio de sesión')}</a></p>
      </section>
    </main>
    <PublicFooter />
  </>
}
