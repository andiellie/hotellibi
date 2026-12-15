'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Preguntas frecuentes: acordeón nativo (<details>), accesible por teclado y lectores de pantalla
// sin JavaScript extra. Estética de las tarjetas glass del sitio.
export default function FaqView() {
  const { t } = useLanguage()
  const f = t.faqPage

  return (
    <main className="px-gutter pb-24 pt-10 sm:pb-32">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-md font-sans text-sm font-medium text-on-dark-secondary transition-colors hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#61ade6]"
        >
          <span aria-hidden="true">←</span>
          {f.backHome}
        </Link>

        <h1 className="mt-8 font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl">{f.title}</h1>
        <p className="mt-4 max-w-2xl font-sans text-lg text-on-dark-secondary">{f.intro}</p>

        <div className="mt-10 space-y-3">
          {f.items.map(({ q, a }) => (
            <details key={q} className="faq-item group">
              <summary className="faq-summary">
                <span>{q}</span>
                <span className="faq-icon" aria-hidden="true" />
              </summary>
              <p className="faq-answer">{a}</p>
            </details>
          ))}
        </div>

        <div className="faq-cta mt-14">
          <p className="font-display text-2xl font-normal text-on-dark-primary">{f.ctaTitle}</p>
          <Link href="/#demo" className="faq-cta-btn">
            {f.ctaButton}
          </Link>
        </div>
      </div>
    </main>
  )
}
