import { LoadingSkeleton } from './loading-skeleton.jsx'
import LoadingStatus from './loading-status.jsx'
import { PageTitle } from './brand-mark.jsx'
import { showFieldError, ValidatedForm } from './form-validation.jsx'
import { useLanguage } from './language.jsx'
import { useEffect, useRef, useState } from 'react'

export async function preparePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10_000_000) {
    throw new Error('Elegí una imagen JPEG, PNG o WebP de hasta 10 MB.')
  }
  const image = await createImageBitmap(file).catch(() => { throw new Error('No se pudo abrir la imagen.') })
  try {
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 384 / Math.max(image.width, image.height))
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    image.close()
  }
}

export default function Profile({ api, onPhotoSaved, showActivity }) {
  const { t, changeLanguage } = useLanguage()
  const [profile, setProfile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [photoVersion, setPhotoVersion] = useState(0)
  const [failedPhotoVersion, setFailedPhotoVersion] = useState(null)
  const [draftPhoto, setDraftPhoto] = useState(null)
  const [preparingPhoto, setPreparingPhoto] = useState(false)
  const [sendingVerification, setSendingVerification] = useState(false)
  const [verificationNotice, setVerificationNotice] = useState('')

  async function resendVerification() {
    setSendingVerification(true)
    setVerificationNotice('')
    try {
      const { emailDelivery } = await api('email/resend', {})
      setVerificationNotice(emailDelivery === 'sent' ? 'Revisá tu correo para verificar tu cuenta.'
        : emailDelivery === 'skipped' ? 'Si solicitaste un correo hace poco, esperá un minuto e intentá de nuevo.'
        : 'No se pudo enviar el correo de verificación.')
    } catch {
      setVerificationNotice('No se pudo enviar el correo de verificación.')
    } finally {
      setSendingVerification(false)
    }
  }

  const photoInput = useRef(null)
  useEffect(() => {
    let mounted = true
    api('profile').then(data => { if (mounted) setProfile(data) })
      .catch(error => { if (mounted) setError(error.message) })
    return () => { mounted = false }
  }, [api])

  async function choosePhoto(event) {
    const form = event.currentTarget.form
    const file = event.currentTarget.files[0]
    if (!file) return
    event.currentTarget.value = ''
    setError('')
    setNotice('')
    setPreparingPhoto(true)
    try {
      const canvas = await preparePhoto(file)
      setDraftPhoto({ name: file.name, canvas })
    } catch (error) {
      if (!showFieldError(form, error, t, 'photo')) setError(error.message)
    } finally {
      setPreparingPhoto(false)
    }
  }

  async function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (busy || preparingPhoto) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const photo = draftPhoto?.canvas.toDataURL('image/jpeg', .82).split(',')[1]
      const updated = await api('profile', {
        name: data.get('name'), phone: data.get('phone'), identityDocument: data.get('identityDocument'),
        language: data.get('language'), photo
      })
      setProfile(updated)
      changeLanguage(updated.language)
      if (photo) {
        const version = Date.now()
        setPhotoVersion(version)
        onPhotoSaved(version)
      }
      setDraftPhoto(null)
      setNotice("Perfil guardado.")
    } catch (error) {
      if (!showFieldError(form, error, t)) setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return <section>
    <a className="nav-link customer-back" href="/panel">{t("← Volver al panel")}</a>
    <div className="heading">
      <PageTitle>{t("Mi perfil")}</PageTitle>
      {showActivity && <a className="nav-link" href="/actividad">{t("Actividad")}</a>}
    </div>
    {error && <p role="alert">{t(error)}</p>}
    {!profile && !error && <LoadingSkeleton label={t("Cargando perfil…")} layout="profile" />}
    {profile?.emailVerified !== undefined && <div className="actions email-verification">
      <span>{t(profile.emailVerified ? "Correo verificado" : "Correo pendiente de verificación")}</span>
      {!profile.emailVerified && <button type="button" className="secondary" disabled={sendingVerification}
        onClick={resendVerification}>{t("Reenviar correo de verificación")}</button>}
      {verificationNotice && <span role="status">{t(verificationNotice)}</span>}
    </div>}
    {profile && <div className="card">
      <ValidatedForm className="profile-form" onSubmit={save}>
        <div className="profile-photo-picker" data-error-group>
          <button type="button" className="member-avatar profile-photo" disabled={busy || preparingPhoto}
            aria-label={t("Elegir foto de perfil")} title={t("Elegir foto de perfil")} onClick={() => photoInput.current.click()}>
            {draftPhoto
              ? <canvas className="profile-photo-preview" aria-hidden="true"
                  width={draftPhoto.canvas.width} height={draftPhoto.canvas.height}
                  ref={preview => { if (preview) preview.getContext('2d').drawImage(draftPhoto.canvas, 0, 0) }} />
              : profile.hasPhoto && failedPhotoVersion !== photoVersion
              ? <img src={'/api/profile/photo?v=' + photoVersion} alt="" onError={() => setFailedPhotoVersion(photoVersion)} />
              : <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" /><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z" />
                </svg>}
          </button>
          <input ref={photoInput} hidden name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
          <small className="muted" role="status">{draftPhoto?.name || t("JPEG, PNG o WebP de hasta 10 MB.")}</small>
        </div>
        <div className="profile-fields">
          <label>{t("Nombre")}<input name="name" autoComplete="name" value={profile.name} maxLength={120} required
            onChange={event => setProfile({ ...profile, name: event.target.value })} /></label>
          <label>{t("Teléfono")}<input name="phone" type="tel" autoComplete="tel" value={profile.phone} maxLength={40}
            onChange={event => setProfile({ ...profile, phone: event.target.value })} /></label>
          <label>{t("Documento de identidad")}<input name="identityDocument" value={profile.identityDocument ?? ''} maxLength={40}
            onChange={event => setProfile({ ...profile, identityDocument: event.target.value })} /></label>
          <label>{t("Idioma de la interfaz")}<select name="language" value={profile.language}
            onChange={event => setProfile({ ...profile, language: event.target.value })}>
            <option value="es" lang="es">Español</option>
            <option value="en" lang="en">English</option>
          </select></label>
          <div className="actions"><button disabled={busy || preparingPhoto}>{busy ? <LoadingStatus inline>{t("Guardando…")}</LoadingStatus> : t("Guardar cambios")}</button></div>
          {notice && <p role="status">{t(notice)}</p>}
        </div>
      </ValidatedForm>
    </div>}
  </section>
}
