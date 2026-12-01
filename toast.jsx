import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLanguage } from './language.jsx'

const ToastContext = createContext(null)
const toastDuration = 5000

export function ToastProvider({ children }) {
  const { t } = useLanguage()
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const nextId = useRef(0)

  const dismiss = useCallback(() => {
    clearTimeout(timer.current)
    setToast(null)
  }, [])

  const showToast = useCallback(message => {
    clearTimeout(timer.current)
    setToast({ id: nextId.current++, message })
    timer.current = setTimeout(dismiss, toastDuration)
  }, [dismiss])

  useEffect(() => () => clearTimeout(timer.current), [])

  return <ToastContext.Provider value={showToast}>
    {children}
    <div className="toast-viewport">
      <div role="status" aria-atomic="true">
        {toast && <span key={toast.id} className="toast-message">{t(toast.message)}</span>}
      </div>
      {toast && <button type="button" className="toast-dismiss" onClick={dismiss}
        aria-label={t("Cerrar notificación")}><span aria-hidden="true">×</span></button>}
    </div>
  </ToastContext.Provider>
}

export function useToast() {
  return useContext(ToastContext)
}
