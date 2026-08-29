import pkg from '../../package.json'

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID
const APP_VERSION = pkg.version

export function initAnalytics() {
  if (!GA_MEASUREMENT_ID) return

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  function gtag() {
    window.dataLayer.push(arguments)
  }
  window.gtag = gtag

  gtag('js', new Date())
  gtag('config', GA_MEASUREMENT_ID)
  // 이후 모든 이벤트에 자동으로 붙는 전역 파라미터
  gtag('set', 'app_version', APP_VERSION)
}

export function trackEvent(name, params = {}) {
  if (!GA_MEASUREMENT_ID || !window.gtag) return
  window.gtag('event', name, params)
}
