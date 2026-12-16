'use client'

import { useMemo, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import DashboardLobby from '@/components/dashboard/DashboardLobby'
import GuideWindow, { type GuideFrame } from '@/components/dashboard/GuideWindow'
import { OVERVIEW } from '@/lib/dashboard-demo'

// "Métricas clave" (Figma "Tutorial/Métricas clave", 2131:2565 + Tablet/Mobile).
// Estado 0 (resumen) numera las tres métricas en el dashboard; tocar una tarjeta
// la resalta y atenúa las otras. Tocarla de nuevo vuelve al resumen.

const YOY = ['compare-occ', 'compare-adr', 'compare-revpar', 'compare-revenue', 'legend']

const FRAMES: Omit<GuideFrame, 'tip'>[] = [
  {
    rings: ['kpi-occ', 'kpi-adr', ...YOY],
    badges: [
      { target: 'kpi-occ', n: 1 },
      { target: 'kpi-adr', n: 2 },
      { target: 'compare-occ', n: 3 },
      { target: 'legend', n: 3 },
    ],
    cursor: 'day-24',
  },
  { rings: ['kpi-occ'], badges: [{ target: 'kpi-occ', n: 1 }], cursor: 'kpi-occ', zoom: 1.35, spotlight: true },
  { rings: ['kpi-adr'], badges: [{ target: 'kpi-adr', n: 2 }], cursor: 'kpi-adr', zoom: 1.35, spotlight: true },
  { rings: YOY, badges: [{ target: 'compare-occ', n: 3 }, { target: 'legend', n: 3 }], cursor: 'compare-adr', zoom: 1.15, spotlight: true },
]

export default function KeyMetrics() {
  const { t } = useLanguage()
  const m = t.metrics
  const d = t.dashboardTour
  const [active, setActive] = useState(0) // 0 = resumen, 1–3 = tarjeta
  const [started, setStarted] = useState(false) // hasta tocar una tarjeta, el dashboard se ve atenuado con una invitación
  const [paused, setPaused] = useState(false)

  const frame = useMemo<GuideFrame>(
    () => ({ ...FRAMES[active], tip: active === 0 ? m.pick : m.cards[active - 1].tip }),
    [active, m],
  )

  return (
    <section id="metricas" className="px-gutter pb-24 sm:pb-32" aria-labelledby="metricas-title">
      <div className="mx-auto max-w-site">
        <p className="font-sans text-caption uppercase tracking-[0.16em] text-on-dark-secondary">{m.eyebrow}</p>
        <h2
          id="metricas-title"
          className="mt-3 font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl lg:text-[48px] lg:leading-[56px] lg:tracking-[-0.96px]"
        >
          {m.heading}
        </h2>
        <p className="mt-5 max-w-2xl font-sans text-lg text-on-dark-secondary lg:text-body">{m.body}</p>

        <div className="km">
          <div className="km-cards">
            {m.cards.map((c, i) => {
              const n = i + 1
              return (
                <button
                  key={n}
                  type="button"
                  className="km-card"
                  aria-pressed={active === n}
                  data-dim={active !== 0 && active !== n}
                  onClick={() => {
                    setStarted(true)
                    setActive(active === n ? 0 : n)
                  }}
                >
                  <span className="km-head">
                    <span className="km-badge">{n}</span>
                    <span className="km-title">{c.title}</span>
                  </span>
                  <span className="km-body">{c.body}</span>
                </button>
              )
            })}
          </div>

          <div className="km-stage">
            <GuideWindow
              frame={frame}
              paused={paused}
              onTogglePause={() => setPaused((v) => !v)}
              labels={{ guiding: d.guiding, paused: d.paused, stop: d.stop, resume: d.resume }}
              className="km-win"
              bare={!started}
            >
              <DashboardLobby state={OVERVIEW} />
            </GuideWindow>
            <div className="km-veil" data-on={!started} aria-hidden={started}>
              <p>{m.startHint}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
