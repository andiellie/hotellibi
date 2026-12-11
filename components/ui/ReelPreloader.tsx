'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { markPreloaderDone } from '@/lib/preloader'

// Preloader "Reel café" (Figma node 2161:274): tres escenas que se disuelven una en otra —
// 01 Mañana (taza + titular), 02 Métricas clave (dashboard + leyenda), 03 Cierre (taza + titular).
// Tiempos del prototipo de Figma: 4,8 s + 6,8 s + 4,3 s, disolvencia de 0,7 s ease-out.
// Es largo para un preloader, por eso: botón "Saltar" siempre visible (WCAG 2.2.2), Escape también saltea,
// y solo se muestra una vez por sesión. El preloader anterior (línea + contador) está en ui/archive/LinePreloader.tsx.
// Responsive (Figma Desktop 1440 / Tablet 834 / Mobile 390): tamaños en globals.css (.reel-*).

const SCENE_MS = [4800, 6800, 4300]
const DISSOLVE_MS = 700
const EXIT_MS = 500
const SEEN_KEY = 'hotellibi-reel-seen'

// Ocupación por día [diciembre 2025, diciembre 2026] como % de la altura del gráfico (Figma: alto 84 px)
const BARS: [number, number][] = [
  [60.48, 84], [73.92, 80.64], [67.2, 84], [84, 77.28], [80.64, 84], [77.28, 72.24], [80.64, 68.04], [84, 82.32],
  [80.64, 62.16], [65.52, 55.44], [52.08, 84], [72.24, 77.28], [58.8, 80.64], [70.56, 84], [50.4, 73.92], [53.76, 58.8],
  [58.8, 60.48], [67.2, 72.24], [55.44, 84], [84, 82.32], [58.8, 84], [53.76, 63.84], [60.48, 70.56], [75.6, 84],
  [70.56, 84], [73.92, 68.88], [84, 60.48], [63.84, 82.32], [68.88, 77.28], [58.8, 84], [84, 84],
].map(([a, b]) => [(a / 84) * 100, (b / 84) * 100])

const KPIS = [
  { label: 'OCCUPANCY', value: '90,4 %', delta: '+4,9 pts' },
  { label: 'ADR', value: '269,20 US$', delta: '+29,24 %' },
  { label: 'REVPAR', value: '243,47 US$', delta: '+38,20 US$' },
  { label: 'REVENUE', value: '203.781 US$', delta: '+31.970,44' },
]

function Cup({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden="true" className="reel-cup" />
}

function Headline({ lines }: { lines: string[] }) {
  return (
    <h2 className="reel-headline reel-rise">
      {lines.map((line) => (
        <span key={line} className="reel-line">{line}</span>
      ))}
    </h2>
  )
}

function Dashboard() {
  return (
    <div className="reel-dash reel-rise" aria-hidden="true">
      <div className="reel-dash__bar">
        <i /><i /><i />
        <span className="reel-dash__url">hotellibi / lobby</span>
      </div>
      <div className="reel-dash__body">
        <div className="reel-dash__head">
          <span className="reel-dash__title">Lobby</span>
          <span className="reel-dash__user">AG  Andrés Galiani · Owner</span>
        </div>
        <div className="reel-dash__kpis">
          {KPIS.map((k) => (
            <div key={k.label} className="reel-kpi">
              <span className="reel-kpi__label">{k.label}</span>
              <span className="reel-kpi__value">{k.value}</span>
              <span className="reel-kpi__delta">{k.delta}</span>
            </div>
          ))}
        </div>
        <div className="reel-chart">
          <div className="reel-chart__head">
            <span>Occupancy</span>
            <span className="reel-chart__legend">
              <span><b style={{ background: '#E68125' }} />Dec 2026</span>
              <span><b style={{ background: '#CFD6E0' }} />Dec 2025</span>
            </span>
          </div>
          <div className="reel-chart__bars">
            {BARS.map(([prev, cur], i) => (
              <span key={i} className="reel-day" style={{ ['--i' as string]: i }}>
                <span className="reel-bar" style={{ height: `${prev}%`, background: '#CFD6E0' }} />
                <span className="reel-bar" style={{ height: `${cur}%`, background: '#E68125' }} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ReelPreloader() {
  const { t } = useLanguage()
  const p = t.preloader
  const [stage, setStage] = useState<'loading' | 'exit' | 'gone'>('loading')
  const [scene, setScene] = useState(0)
  const skipRef = useRef<HTMLButtonElement>(null)
  const timers = useRef<number[]>([])
  const reduced = useRef(false)

  const finished = useRef(false)

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    try {
      window.sessionStorage.setItem(SEEN_KEY, '1')
    } catch {}
    markPreloaderDone()
    setStage('exit')
    timers.current.push(window.setTimeout(() => setStage('gone'), reduced.current ? 200 : EXIT_MS))
  }, [])

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = false
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === '1'
    } catch {}
    if (seen) {
      markPreloaderDone()
      setStage('gone')
      return
    }

    // Con "reducir movimiento" las escenas duran la mitad.
    const k = reduced.current ? 0.5 : 1
    let t0 = 0
    SCENE_MS.forEach((ms, i) => {
      t0 += ms * k
      if (i < SCENE_MS.length - 1) {
        const next = i + 1
        timers.current.push(window.setTimeout(() => setScene(next), t0))
      } else {
        timers.current.push(window.setTimeout(finish, t0))
      }
    })

    skipRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      timers.current.forEach(window.clearTimeout)
    }
  }, [finish])

  // Mientras el preloader está visible la página de atrás no se desplaza.
  useEffect(() => {
    if (stage !== 'loading') return
    const html = document.documentElement
    const prevHtml = html.style.overflow
    const prevBody = document.body.style.overflow
    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prevHtml
      document.body.style.overflow = prevBody
    }
  }, [stage])

  if (stage === 'gone') return null

  const total = SCENE_MS.reduce((a, b) => a + b, 0) * (reduced.current ? 0.5 : 1)

  return (
    <div
      className={`preloader reel${stage === 'exit' ? ' preloader--exit' : ''}`}
      role="region"
      aria-label={p.label}
      style={{ ['--reel-dissolve' as string]: `${DISSOLVE_MS}ms` }}
    >
      <section className={`reel-scene${scene === 0 ? ' reel-scene--on' : ''}`} aria-hidden={scene !== 0}>
        <Cup src="/images/preloader/cup-morning.svg" />
        <Headline lines={p.scene1} />
      </section>

      <section className={`reel-scene${scene === 1 ? ' reel-scene--on' : ''}`} aria-hidden={scene !== 1}>
        <Dashboard />
        <p className="reel-caption reel-rise">{p.caption}</p>
      </section>

      <section className={`reel-scene${scene === 2 ? ' reel-scene--on' : ''}`} aria-hidden={scene !== 2}>
        <Cup src="/images/preloader/cup-close.svg" />
        <Headline lines={p.scene3} />
      </section>

      <button ref={skipRef} type="button" onClick={finish} className="reel-skip">
        {p.skip}
        <span className="reel-skip__icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3l5 5-5 5M9 3l5 5-5 5" />
          </svg>
        </span>
      </button>
      <div aria-hidden="true" className="reel-progress" style={{ animationDuration: `${total}ms` }} />
    </div>
  )
}
