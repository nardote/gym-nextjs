import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { translate } from './translate.js'

const LanguageContext = createContext(null)
const storageKey = 'gimancio-language'

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('es')

  useEffect(() => {
    if (localStorage.getItem(storageKey) === 'en') setLanguage('en')
  }, [])

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'es-AR'
  }, [language])

  const value = useMemo(() => ({
    language,
    locale: language === 'en' ? 'en-US' : 'es-AR',
    t: text => translate(text, language),
    changeLanguage(next) {
      const selected = next === 'en' ? 'en' : 'es'
      localStorage.setItem(storageKey, selected)
      setLanguage(selected)
    }
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  return useContext(LanguageContext)
}
