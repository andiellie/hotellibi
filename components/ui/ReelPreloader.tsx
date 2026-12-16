'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import DashboardLobby from '@/components/dashboard/DashboardLobby'
import { OVERVIEW } from '@/lib/dashboard-demo'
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

// Escena 02: el dashboard real de HotelliBI (la misma réplica del Lobby que usa el recorrido) con
// anillos y etiquetas sobre Ocupación, Tarifa y las barras. En pantallas angostas se dibuja con el
// diseño de tablet (700 px) y se reduce, así nada se junta ni se corta.
const DESIGN_W = 700
const HL = [
  { key: 'kpi-occ', n: 1, tag: 0 },
  { key: 'kpi-adr', n: 2, tag: 1 },
  { key: 'chart', n: 3, tag: 2, chart: true },
]

type Box = { n: number; tag: number; chart?: boolean; x: number; y: number; w: number; h: number }

function Dashboard({ tags }: { tags: string[] }) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [designW, setDesignW] = useState<number | null>(null)
  const [height, setHeight] = useState<number | null>(null)
  const [boxes, setBoxes] = useState<Box[]>([])

  const measure = useCallback(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return
    const w = outer.clientWidth
    const narrow = w < 560
    const dw = narrow ? DESIGN_W : w
    const sc = w / dw
    setDesignW(narrow ? dw : null)
    setScale(sc)
    setHeight(inner.offsetHeight * sc)
    const base = inner.getBoundingClientRect()
    const cur = base.width / inner.offsetWidth || 1 // escala aplicada hoy (puede ir un paso atrás de `sc`)
    setBoxes(
      HL.flatMap((h) => {
        const el = inner.querySelector<HTMLElement>(`[data-guide="${h.key}"]`)
        if (!el) return []
        const r = el.getBoundingClientRect()
        return [{ ...h, x: (r.left - base.left) / cur, y: (r.top - base.top) / cur, w: r.width / cur, h: r.height / cur }]
      }),
    )
  }, [])

  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (outerRef.current) ro.observe(outerRef.current)
    if (innerRef.current) ro.observe(innerRef.current)
    // una vez más cuando se asientan las fuentes y la escala
    const t = window.setTimeout(measure, 400)
    document.fonts?.ready.then(measure)
    return () => {
      ro.disconnect()
      window.clearTimeout(t)
    }
  }, [measure])

  return (
    <div className="reel-dash reel-rise" aria-hidden="true">
      <div className="reel-dash__bar">
        <i /><i /><i />
        <span className="reel-dash__url">hotellibi / lobby</span>
      </div>
      <div className="reel-dash__body" ref={outerRef} style={height ? { height } : undefined}>
        <div
          ref={innerRef}
          className="reel-lobby"
          style={{ width: designW ?? '100%', transform: `scale(${scale})`, transformOrigin: '0 0' }}
        >
          <DashboardLobby state={OVERVIEW} />
        </div>
        {boxes.map((b) => (
          <span
            key={b.n}
            className="reel-hlbox"
            style={{ left: b.x * scale, top: b.y * scale, width: b.w * scale, height: b.h * scale }}
          >
            <span className={`reel-ring reel-hl-${b.n}`} />
            <span className={`reel-tag${b.chart ? ' reel-tag--chart' : ''} reel-hl-${b.n}`}>{tags[b.tag]}</span>
          </span>
        ))}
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
        <Dashboard tags={p.tags} />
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
      </button>
      <div aria-hidden="true" className="reel-progress" style={{ animationDuration: `${total}ms` }} />
    </div>
  )
}
