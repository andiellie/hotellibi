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
  { label: 'OCCUPANCY', to: 90.4, dec: 1, suf: ' %', delta: '+4,9 pts', ring: 1 },
  { label: 'ADR', to: 269.2, dec: 2, suf: ' US$', delta: '+29,24 %', ring: 2 },
  { label: 'REVPAR', to: 243.47, dec: 2, suf: ' US$', delta: '+38,20 US$', ring: 0 },
  { label: 'REVENUE', to: 203781, dec: 0, suf: ' US$', delta: '+31.970,44', ring: 0 },
]

// Cuenta animada de los KPI (prototipo CoffeeReel): arranca a los 0,7 s de entrar la escena y dura 1,5 s.
function Counter({ to, dec, suf, run, still }: { to: number; dec: number; suf: string; run: boolean; still: boolean }) {
  const [v, setV] = useState(still ? to : 0)
  useEffect(() => {
    if (still) { setV(to); return }
    if (!run) { setV(0); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - t0 - 700) / 1500))
      setV(to * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to, still])
  return <>{new Intl.NumberFormat('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v)}{suf}</>
}

function Cup() {
  // Icono Figma "Icon/Cup" en línea, para que el vapor se anime (prototipo CoffeeReel).
  return (
    <svg className="reel-cup" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path className="reel-steam" pathLength={1} d="M35.2 32C30.4 25.6 40 22.4 35.2 14.4" strokeWidth="1.6" strokeLinecap="round" stroke="#F4F1F1" />
      <path className="reel-steam reel-steam--2" pathLength={1} d="M49.6 32C44.8 25.6 54.4 22.4 49.6 14.4" strokeWidth="1.6" strokeLinecap="round" stroke="#F4F1F1" />
      <path className="reel-steam reel-steam--3" pathLength={1} d="M64 32C59.2 25.6 68.8 22.4 64 14.4" strokeWidth="1.6" strokeLinecap="round" stroke="#F4F1F1" />
      <path d="M22.4 43.2H75.2V60.8C75.2 72.8 65.6 82.4 53.6 82.4H44C32 82.4 22.4 72.8 22.4 60.8V43.2Z" fill="white" fillOpacity="0.05" strokeWidth="1.76" strokeLinejoin="round" stroke="#F4F1F1" />
      <path d="M75.2 48H80C86.4 48 90.4 52 90.4 57.6C90.4 63.2 86.4 67.2 80 67.2H73.6" strokeWidth="1.76" strokeLinecap="round" stroke="#F4F1F1" />
      <path d="M48.8 47.2C63.3803 47.2 75.2 45.4091 75.2 43.2C75.2 40.9909 63.3803 39.2 48.8 39.2C34.2197 39.2 22.4 40.9909 22.4 43.2C22.4 45.4091 34.2197 47.2 48.8 47.2Z" fill="#E68125" fillOpacity="0.35" strokeWidth="1.6" stroke="#F4F1F1" />
      <path opacity="0.55" d="M14.4 88H83.2" strokeWidth="1.76" strokeLinecap="round" stroke="#F4F1F1" />
    </svg>
  )
}

function Headline({ lines }: { lines: string[] }) {
  // Cada palabra entra con desenfoque, en cascada (prototipo CoffeeReel). Las líneas aparecen en bloques.
  let i = 0
  return (
    <h2 className="reel-headline">
      {lines.map((line, li) => (
        <span key={line} className="reel-line">
          {line.split(' ').map((w, wi) => (
            <span key={wi} className="reel-word" style={{ ['--i' as string]: i++, ['--d' as string]: li * 450 }}>
              {w}{' '}
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}

function Dashboard({ run, still, tags }: { run: boolean; still: boolean; tags: string[] }) {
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
              <span className="reel-kpi__value"><Counter to={k.to} dec={k.dec} suf={k.suf} run={run} still={still} /></span>
              <span className="reel-kpi__delta">{k.delta}</span>
              {k.ring > 0 && (
                <>
                  <span className={`reel-ring reel-hl-${k.ring}`} />
                  <span className={`reel-tag reel-hl-${k.ring}`}>{tags[k.ring - 1]}</span>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="reel-chart">
          <span className="reel-ring reel-hl-3" />
          <span className="reel-tag reel-tag--chart reel-hl-3">{tags[2]}</span>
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
        <Cup />
        <Headline lines={p.scene1} />
      </section>

      <section className={`reel-scene${scene === 1 ? ' reel-scene--on' : ''}`} aria-hidden={scene !== 1}>
        <Dashboard run={scene === 1} still={reduced.current} tags={p.tags} />
        <div className="reel-subs reel-rise" role="text" aria-label={p.caption}>
          {p.captions.map((c, i) => (
            <p key={c} className={`reel-caption reel-sub-${i + 1}`} aria-hidden="true">{c}</p>
          ))}
        </div>
      </section>

      <section className={`reel-scene${scene === 2 ? ' reel-scene--on' : ''}`} aria-hidden={scene !== 2}>
        <Cup />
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
