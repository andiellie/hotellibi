'use client'

import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Intro del recorrido por el dashboard (debajo de "Datos que se convierten en decisiones").
// Mismo estilo de encabezado que Features.
export default function DashboardTour() {
  const { t } = useLanguage()
  return (
    <section id="recorrido" className="px-gutter pb-24 sm:pb-32">
      <div className="mx-auto max-w-site text-left">
        <h2 className="font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl lg:text-[48px] lg:leading-[56px] lg:tracking-[-0.96px]">
          {t.dashboardTour.heading}
        </h2>
        <p className="mt-5 max-w-2xl font-sans text-lg text-on-dark-secondary lg:text-body">{t.dashboardTour.body}</p>
      </div>
    </section>
  )
}
