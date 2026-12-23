'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { usePreloaderDone } from '@/lib/preloader'
import OrbitGlowButton from '@/components/ui/OrbitGlowButton'
import { CALENDLY_URL } from '@/lib/contact'
import { openCalendlyPopup } from '@/lib/calendly'

// Misma validación que el formulario de la demo: exige una forma real de local@dominio.tld.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/

// Modal que invita a agendar la demo tras 3 minutos en la página (contados desde que termina el preloader).
// Reglas: una sola vez por sesión, no aparece si el visitante ya está viendo el formulario de la demo,
// se cierra con Escape, el botón de cerrar, "Ahora no" o un clic fuera, y devuelve el foco a donde estaba.

const DELAY_MS = 3 * 60 * 1000
const SEEN_KEY = 'hotellibi-demo-modal-seen'

// Reloj blanco animado: las manecillas giran sin parar (horas lento, minutos rápido).
function ClockIcon() {
  return (
    <svg className="mx-auto mb-6 block" width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.25" stroke="#fff" strokeWidth="1.5" />
      <g className="clock-hand clock-hand--hour">
        <rect x="11.25" y="7.6" width="1.5" height="5.15" rx="0.75" fill="#fff" />
      </g>
      <g className="clock-hand clock-hand--min">
        <rect x="11.25" y="5" width="1.5" height="7.75" rx="0.75" fill="#fff" />
      </g>
      <circle cx="12" cy="12" r="1.4" fill="#fff" />
    </svg>
  )
}

export default function DemoReminderModal() {
  const { t } = useLanguage()
  const m = t.demoModal
  const d = t.demoBooking
  const preloaderDone = usePreloaderDone()
  const [open, setOpen] = useState(false)
  const [entered, setEntered] = useState(false)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState(false)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  const close = useCallback(() => {
    setEntered(false)
    window.setTimeout(() => {
      setOpen(false)
      returnFocus.current?.focus?.({ preventScroll: true })
    }, 200)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!EMAIL_PATTERN.test(value)) {
      setEmailError(true)
      return
    }
    setEmailError(false)
    // Igual que el formulario de la demo: con Calendly configurado abre el popup con el correo precargado;
    // sin él, muestra la confirmación.
    if (CALENDLY_URL) {
      if (busy) return
      setBusy(true)
      openCalendlyPopup(CALENDLY_URL, { name: '', email: value, pms: '' }).finally(() => {
        setBusy(false)
        close()
      })
      return
    }
    setSent(true)
  }

  // Temporizador: 3 minutos después de que el preloader sale.
  useEffect(() => {
    if (!preloaderDone) return
    // En localhost, o con ?modal=1 en la URL, se abre a los 2 s y sin límite de sesión (para revisar el diseño).
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)
    const preview = isLocal || new URLSearchParams(window.location.search).get('modal') === '1'
    try {
      if (!preview && window.sessionStorage.getItem(SEEN_KEY) === '1') return
    } catch {}
    const id = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SEEN_KEY, '1')
      } catch {}
      // Si ya está mirando el formulario de la demo, no lo interrumpimos.
      const demo = preview ? null : document.getElementById('demo')?.getBoundingClientRect()
      if (demo && demo.top < window.innerHeight && demo.bottom > 0) return
      returnFocus.current = document.activeElement as HTMLElement | null
      setOpen(true)
    }, preview ? 2000 : DELAY_MS)
    return () => window.clearTimeout(id)
  }, [preloaderDone])

  // Al abrir: animación de entrada, foco al diálogo, scroll bloqueado, Escape y trampa de foco.
  useEffect(() => {
    if (!open) return
    const raf = requestAnimationFrame(() => {
      setEntered(true)
      dialogRef.current?.querySelector<HTMLElement>('[data-autofocus], input')?.focus({ preventScroll: true })
    })
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const items = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input'),
      )
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      html.style.overflow = prev
    }
  }, [open, close])

  if (!open) return null

  return (
    <div
      className={`fixed inset-0 z-[110] flex items-center justify-center bg-[#000510]/35 px-5 backdrop-blur-xl backdrop-saturate-125 transition-opacity duration-200 ease-out motion-reduce:transition-none ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={close}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-modal-title"
        aria-describedby="demo-modal-text"
        onClick={(e) => e.stopPropagation()}
        className={`demo-modal relative w-full max-w-md p-8 text-center transition-all duration-300 ease-out motion-reduce:transition-none sm:p-10 ${
          entered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-95 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={close}
          aria-label={m.close}
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-on-dark-secondary transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>

        <ClockIcon />
        {sent ? (
          <>
            <h2 id="demo-modal-title" className="font-display text-balance text-[1.75rem] font-medium leading-[1.15] tracking-tight text-on-dark-primary sm:text-3xl">
              {d.confirmedTitle}
            </h2>
            <p id="demo-modal-text" className="mx-auto mt-4 max-w-sm text-pretty font-sans text-[1.0625rem] leading-7 text-on-dark-secondary" role="status">
              {d.confirmedMessage}
            </p>
            <button
              type="button"
              onClick={close}
              data-autofocus
              className="mt-8 min-h-11 rounded-full border border-white/15 px-6 font-sans text-sm font-semibold text-white transition-colors hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {m.close}
            </button>
          </>
        ) : (
          <>
            <h2 id="demo-modal-title" className="font-display text-balance text-[1.75rem] font-medium leading-[1.15] tracking-tight text-on-dark-primary sm:text-3xl">
              {m.title}
            </h2>
            <p id="demo-modal-text" className="mx-auto mt-4 max-w-sm text-pretty font-sans text-[1.0625rem] leading-7 text-on-dark-secondary">
              {m.text}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 text-left">
              <label htmlFor="demo-modal-email" className="glass-label">
                {d.emailLabel}
              </label>
              <input
                id="demo-modal-email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError(false)
                }}
                required
                autoComplete="email"
                inputMode="email"
                maxLength={100}
                placeholder="carlos@hotel.com"
                aria-invalid={emailError}
                aria-describedby={emailError ? 'demo-modal-email-error' : undefined}
                className={`glass-field${emailError ? ' glass-field--error' : ''}`}
              />
              {emailError && (
                <p id="demo-modal-email-error" role="alert" className="mt-2 font-sans text-caption font-medium text-brand-orange">
                  {d.emailInvalid}
                </p>
              )}
              <div className="mt-6 flex flex-col items-center gap-3">
                <OrbitGlowButton type="submit" arrow busy={busy} label={busy ? d.submitOpening : m.cta} className="w-full" />
                <button
                  type="button"
                  onClick={close}
                  className="min-h-11 rounded-full px-5 font-sans text-sm font-medium text-on-dark-secondary transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {m.dismiss}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
