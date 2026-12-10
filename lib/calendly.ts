// Carga el widget oficial de Calendly bajo demanda y abre el popup con datos precargados.
type Prefill = { name: string; email: string; pms: string }

type CalendlyApi = {
  initPopupWidget: (opts: { url: string; prefill?: Record<string, unknown> }) => void
}

declare global {
  interface Window {
    Calendly?: CalendlyApi
  }
}

const WIDGET_JS = 'https://assets.calendly.com/assets/external/widget.js'
const WIDGET_CSS = 'https://assets.calendly.com/assets/external/widget.css'

let loading: Promise<CalendlyApi> | null = null

function loadCalendly(): Promise<CalendlyApi> {
  if (window.Calendly) return Promise.resolve(window.Calendly)
  if (loading) return loading
  loading = new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = WIDGET_CSS
    document.head.appendChild(link)

    const script = document.createElement('script')
    script.src = WIDGET_JS
    script.async = true
    script.onload = () => (window.Calendly ? resolve(window.Calendly) : reject(new Error('Calendly no cargó')))
    script.onerror = () => {
      loading = null
      reject(new Error('Calendly no cargó'))
    }
    document.body.appendChild(script)
  })
  return loading
}

export function openCalendlyPopup(url: string, prefill: Prefill): Promise<void> {
  return loadCalendly()
    .then((calendly) =>
      calendly.initPopupWidget({
        url,
        // a1 = primera pregunta personalizada del evento (ej. "¿Qué PMS usás?")
        prefill: { name: prefill.name, email: prefill.email, customAnswers: { a1: prefill.pms } },
      }),
    )
    // Si el script falla (bloqueador, red), abrimos Calendly en otra pestaña.
    .catch(() => {
      window.open(url, '_blank', 'noopener')
    })
}
