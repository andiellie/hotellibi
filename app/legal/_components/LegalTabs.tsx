'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

type Tab = 'privacidad' | 'terminos'

export default function LegalTabs() {
  const { t } = useLanguage()
  const searchParams = useSearchParams()
  const initialTab: Tab = searchParams.get('tab') === 'terminos' ? 'terminos' : 'privacidad'
  const [tab, setTab] = useState<Tab>(initialTab)
  const l = t.legalPage

  const tabButtonClass = (target: Tab) =>
    `rounded-pillar-card border px-5 py-2.5 font-sans text-sm font-semibold transition ${
      tab === target
        ? 'border-white/30 bg-white/10 text-white'
        : 'border-white/15 text-on-dark-secondary hover:border-white/30 hover:text-white'
    }`

  const title = tab === 'privacidad' ? l.privacyTitle : l.termsTitle
  const updated = tab === 'privacidad' ? l.privacyUpdated : l.termsUpdated
  const body = tab === 'privacidad' ? l.privacyBody : l.termsBody

  return (
    <div className="mx-auto max-w-3xl px-5 py-24 sm:py-32">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setTab('privacidad')} className={tabButtonClass('privacidad')}>
          {l.privacyTab}
        </button>
        <button type="button" onClick={() => setTab('terminos')} className={tabButtonClass('terminos')}>
          {l.termsTab}
        </button>
      </div>

      <h1 className="mt-10 font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl">
        {title}
      </h1>
      <p className="mt-3 font-sans text-sm text-on-dark-muted">{updated}</p>

      <div className="mt-8 space-y-5 font-sans leading-7 text-on-dark-secondary">
        {body.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      {tab === 'privacidad' && (
        <section
          aria-labelledby="privacy-rights"
          className="mt-12 rounded-2xl border border-[#ff8f29]/30 bg-[#ff8f29]/[0.06] p-6 sm:p-8"
        >
          <h2 id="privacy-rights" className="font-display text-2xl font-normal tracking-tight text-[#ff8f29] sm:text-3xl">
            {l.rights.title}
          </h2>
          <p className="mt-4 font-sans leading-7 text-on-dark-primary">{l.rights.intro}</p>
          <ul className="mt-5 space-y-3 font-sans leading-7 text-on-dark-secondary">
            {l.rights.items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden="true" className="mt-3 size-1.5 flex-none rounded-full bg-[#ff8f29]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 font-sans leading-7 text-on-dark-secondary">{l.rights.how}</p>
          <a
            href={`mailto:contacto@hotellibi.com?subject=${encodeURIComponent(l.rights.mailSubject)}`}
            className="mt-6 inline-flex items-center rounded-full bg-[#ff8f29] px-6 py-3 font-sans text-sm font-bold text-[#1a0d00] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8f29]"
          >
            {l.rights.cta}
          </a>
          <p className="mt-6 font-sans text-sm leading-6 text-on-dark-muted">{l.rights.aaip}</p>
        </section>
      )}
    </div>
  )
}
