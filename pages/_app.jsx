import 'driver.js/dist/driver.css'
import '../styles.css'
import '../home.css'

import { LanguageProvider } from '../language.jsx'
import { ToastProvider } from '../toast.jsx'

export default function Application({ Component, pageProps }) {
  return <LanguageProvider><ToastProvider><Component {...pageProps} /></ToastProvider></LanguageProvider>
}
