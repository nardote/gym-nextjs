const usageMeasurementId = 'G-0QN10V3MD9'
const usageContext = {
  page_location: 'https://www.gimancio.com/panel',
  page_referrer: '',
  page_title: 'Gimancio'
}
let usageTagInitialized = false

export function trackUsage(eventName, eventCallback) {
  if (window.location.origin !== 'https://www.gimancio.com') return

  try { sendEvent(eventName, eventCallback) } catch { eventCallback?.() }
}

function sendEvent(eventName, eventCallback) {
  const context = window.location.pathname === '/demo'
    ? { ...usageContext, page_location: 'https://www.gimancio.com/demo', page_title: 'Demo interactiva | Gimancio' }
    : usageContext
  const layer = window.gimancioUsageLayer ??= []
  function gtag() { layer.push(arguments) }

  if (!usageTagInitialized) {
    usageTagInitialized = true
    gtag('js', new Date())
    gtag('config', usageMeasurementId, {
      ...context,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    })
    const script = document.createElement('script')
    script.async = true
    script.referrerPolicy = 'no-referrer'
    script.src = `https://www.googletagmanager.com/gtag/js?id=${usageMeasurementId}&l=gimancioUsageLayer`
    document.head.appendChild(script)
  }

  gtag('event', eventName, {
    ...context,
    ...(window.location.pathname === '/' && { page_location: 'https://www.gimancio.com/' }),
    send_to: usageMeasurementId,
    ...(eventCallback && { event_callback: eventCallback, event_timeout: 750 })
  })
}

export function beforeNavigation(name) {
  if (window.location.origin !== 'https://www.gimancio.com') return
  return new Promise(resolve => {
    const timer = window.setTimeout(resolve, 750)
    trackUsage(name, () => {
      window.clearTimeout(timer)
      resolve()
    })
  })
}
