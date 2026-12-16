'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import GlassSelect from '@/components/ui/GlassSelect'
import { CALENDLY_URL } from '@/lib/contact'
import { openCalendlyPopup } from '@/lib/calendly'

const NAME_MAX = 80
const EMAIL_MAX = 100
const PMS_OTHER_MAX = 60

// Requires a real-looking local@domain.tld shape — rejects "carlos@hotel" or "carlos@.com".
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/

export default function DemoBooking() {
  const { t } = useLanguage()
  const d = t.demoBooking
  const { ref, visible } = useScrollReveal<HTMLDivElement>()
  const [demoData, setDemoData] = useState({
    name: '',
    email: '',
    pms: '',
    pmsOtherText: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [showWaitlistModal, setShowWaitlistModal] = useState(false)
  const [waitlistModalEntered, setWaitlistModalEntered] = useState(false)
  const [hasStartedForm, setHasStartedForm] = useState(false)
  const [openingCalendly, setOpeningCalendly] = useState(false)

  const closeWaitlistModal = () => {
    setWaitlistModalEntered(false)
    window.setTimeout(() => setShowWaitlistModal(false), 200)
  }

  useEffect(() => {
    if (!showWaitlistModal) return
    const raf = requestAnimationFrame(() => setWaitlistModalEntered(true))
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWaitlistModal()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [showWaitlistModal])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setDemoData((prev) => ({
      ...prev,
      [name]: value,
      // Drop the free-text PMS when the visitor switches away from "otro", so stale text is never submitted.
      ...(name === 'pms' && value !== 'otro' ? { pmsOtherText: '' } : {}),
    }))
    if (name === 'email') setEmailError(false)
    if (!hasStartedForm) {
      setHasStartedForm(true)
      setShowWaitlistModal(true)
    }
  }

  const handlePmsChange = (value: string) =>
    handleChange({ target: { name: 'pms', value } } as React.ChangeEvent<HTMLSelectElement>)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!EMAIL_PATTERN.test(demoData.email.trim())) {
      setEmailError(true)
      return
    }
    setEmailError(false)
    if (CALENDLY_URL) {
      const pms = demoData.pms === 'otro' ? demoData.pmsOtherText : demoData.pms
      if (openingCalendly) return
      setOpeningCalendly(true)
      openCalendlyPopup(CALENDLY_URL, { name: demoData.name.trim(), email: demoData.email.trim(), pms }).finally(() =>
        setOpeningCalendly(false),
      )
      return
    }
    setSubmitted(true)
    setDemoData({ name: '', email: '', pms: '', pmsOtherText: '' })
  }

  return (
    <section id="demo" className="px-gutter py-24 sm:py-32">
      <div ref={ref} className="mx-auto grid max-w-site gap-12 lg:grid-cols-2 lg:items-stretch lg:gap-20">
        <div
          className={`transition-all duration-700 ease-out motion-reduce:!translate-x-0 motion-reduce:!opacity-100 motion-reduce:!transition-none lg:flex lg:flex-col lg:justify-center ${
            visible ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'
          }`}
        >
          <h2 className="font-display text-balance text-4xl leading-[1.1] tracking-tight text-on-dark-primary sm:text-5xl">
            <span className="font-medium">{d.titleBold}</span>{' '}
            <span className="font-normal">{d.titleNormal}</span>
          </h2>
          <p className="mt-6 max-w-md text-pretty font-sans text-[1.0625rem] leading-7 text-on-dark-secondary">
            {d.description}
          </p>

          <ul role="list" aria-label={d.checklistLabel} className="mt-8 space-y-5 font-sans text-[1.0625rem] leading-7">
            {d.checklist.map((item, i) => (
              <li
                key={item}
                className="flex items-start gap-3 text-on-dark-secondary transition-all duration-500 ease-out motion-reduce:!translate-x-0 motion-reduce:!opacity-100 motion-reduce:!transition-none"
                style={{
                  transitionDelay: `${150 + i * 100}ms`,
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'translateX(0)' : 'translateX(-12px)',
                }}
              >
                {/* Círculo fijo con degradado naranja → naranja quemado; la palomita se dibuja al entrar en vista */}
                <svg viewBox="0 0 20 20" width="20" height="20" fill="none" className="mt-1 flex-none" aria-hidden="true">
                  <defs>
                    <linearGradient id={`demo-check-gradient-${i}`} x1="0" y1="0" x2="20" y2="20" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FF8A3D" />
                      <stop offset="100%" stopColor="#C2410C" />
                    </linearGradient>
                  </defs>
                  <circle cx="10" cy="10" r="9" stroke={`url(#demo-check-gradient-${i})`} strokeWidth="2" />
                  <path
                    d="M6 10.5l2.75 2.75L14.25 7.5"
                    stroke={`url(#demo-check-gradient-${i})`}
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={100}
                    strokeDasharray={100}
                    className="motion-reduce:!transition-none"
                    style={{
                      strokeDashoffset: visible ? 0 : 100,
                      transition: `stroke-dashoffset 0.6s cubic-bezier(0.65, 0, 0.35, 1) ${150 + i * 150 + 400}ms`,
                    }}
                  />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className={`glass-panel relative flex flex-col transition-all duration-700 ease-out motion-reduce:!translate-x-0 motion-reduce:!opacity-100 motion-reduce:!transition-none ${
            visible ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
          }`}
          style={{ transitionDelay: '150ms' }}
        >
          {submitted ? (
            <div className="relative flex min-h-[420px] flex-1 flex-col items-center justify-center p-8 text-center sm:p-10">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-brand-orange text-brand-orange">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12l6 6L20 6" />
                </svg>
              </span>
              <h3 className="mt-6 font-sans text-h3 font-medium text-on-dark-primary">
                {d.confirmedTitle}
              </h3>
              <p className="mt-3 max-w-sm font-sans leading-6 text-on-dark-secondary lg:text-body lg:leading-6">
                {d.confirmedMessage}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="relative flex flex-1 flex-col justify-center p-8 sm:p-10">
              <div>
                <label htmlFor="name" className="glass-label">
                  {d.nameLabel}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={demoData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  maxLength={NAME_MAX}
                  placeholder={d.namePlaceholder}
                  className="glass-field"
                />
              </div>

              <div className="mt-6">
                <label htmlFor="email" className="glass-label">
                  {d.emailLabel}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={demoData.email}
                  onChange={handleChange}
                  onBlur={() => {
                    if (demoData.email && !EMAIL_PATTERN.test(demoData.email.trim())) setEmailError(true)
                  }}
                  required
                  autoComplete="email"
                  inputMode="email"
                  maxLength={EMAIL_MAX}
                  placeholder="carlos@hotel.com"
                  aria-invalid={emailError}
                  aria-describedby={emailError ? 'email-error' : undefined}
                  className={`glass-field${emailError ? ' glass-field--error' : ''}`}
                />
                {emailError && (
                  <p id="email-error" role="alert" className="mt-2 font-sans text-caption font-medium text-brand-orange">
                    {d.emailInvalid}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <label htmlFor="pms" id="pms-label" className="glass-label">
                  {d.pmsLabel}
                </label>
                <GlassSelect
                  id="pms"
                  name="pms"
                  value={demoData.pms}
                  required
                  placeholder={d.pmsPlaceholder}
                  onChange={(value) => handlePmsChange(value)}
                  options={[
                    { value: 'cloudbeds', label: 'Cloudbeds' },
                    { value: 'opera', label: 'Opera PMS' },
                    { value: 'mews', label: 'Mews' },
                    { value: 'venis', label: 'Venis' },
                    { value: 'pexol', label: 'Pexol' },
                    { value: 'cqr', label: 'CQR' },
                    { value: 'wubook', label: 'Wubook' },
                    { value: 'cloudbs', label: 'Cloud BS' },
                    { value: 'otro', label: d.pmsOther },
                  ]}
                />
                {demoData.pms === 'otro' && (
                  <input
                    type="text"
                    id="pmsOtherText"
                    name="pmsOtherText"
                    value={demoData.pmsOtherText}
                    onChange={handleChange}
                    required
                    maxLength={PMS_OTHER_MAX}
                    placeholder={d.pmsOtherPlaceholder}
                    className="glass-field mt-3"
                  />
                )}
              </div>

              <div className="mt-8 border-t border-white/10 pt-8 text-center">
                {/* Estilo del botón oficial de Calendly, variante blanca */}
                <button type="submit" className="calendly-button" aria-busy={openingCalendly} disabled={openingCalendly}>
                  {d.submit}
                  <span>{openingCalendly ? d.submitOpening : d.submitHint}</span>
                </button>
                <p className="mt-4 font-sans text-caption font-medium text-on-dark-muted">{d.formNote}</p>
                {/* Leyenda de la Ley 25.326 de Protección de los Datos Personales (Argentina) */}
                <p className="mx-auto mt-3 max-w-md text-pretty font-sans text-[0.75rem] leading-[1.125rem] text-on-dark-muted">
                  {d.legalNotice}{' '}
                  <a
                    href="/legal?tab=privacidad"
                    className="underline underline-offset-2 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#61ade6]"
                  >
                    {d.legalNoticeLink}
                  </a>
                  .
                </p>
              </div>
            </form>
          )}
        </div>
      </div>

      {showWaitlistModal && (
        <div
          className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-5 backdrop-blur-sm transition-opacity duration-200 ease-out ${
            waitlistModalEntered ? 'opacity-100' : 'opacity-0'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="waitlist-modal-title"
          onClick={closeWaitlistModal}
        >
          <div
            className={`glass-panel w-full max-w-md p-8 text-center transition-all duration-200 ease-out ${
              waitlistModalEntered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-95 opacity-0'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="waitlist-modal-title" className="font-sans text-h3 font-medium text-on-dark-primary">
              {d.waitlistNote}
            </h3>
            <button
              type="button"
              onClick={closeWaitlistModal}
              className="glass-submit mt-6 w-full"
            >
              {d.waitlistAccept}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
