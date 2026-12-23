'use client'
/* eslint-disable @next/next/no-img-element -- SVG estáticos del mockup, tamaños exactos del diseño */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import DashboardLobby from '@/components/dashboard/DashboardLobby'
import { COMP_CABA, OVERVIEW } from '@/lib/dashboard-demo'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Storyboard (Figma "Storyboard", 2206:274): 11 escenas de 1280×720 que se reproducen solas con Play.
// El MacBook es una sola pieza que cambia de encuadre entre escenas (cámara); las frases entran y salen
// con fundido. El dashboard es el mismo "Lobby" que usa el recorrido guiado.

// Tipografía del video: Neue Haas Grotesk (la del sitio). El dashboard conserva Inter, como el producto.
const FONT = 'var(--font-neue-haas), var(--font-display), system-ui, sans-serif'

const STAGE_W = 1280
const STAGE_H = 720
const W0 = 1654.8 // ancho de pantalla de referencia del MacBook (escena "Métricas")
const H0 = 1033.2
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

type Cam = { x: number; y: number; w: number; blur?: number; opacity?: number }
type Content = 'login' | 'overview' | 'compset'
type Scene = {
  id: string
  ms: number
  /** Encuadre del MacBook; sin `cam` la escena es solo texto */
  cam?: Cam
  content?: Content
  highlights?: boolean
  play?: boolean
  caption?: 'login' | 'metrics' | 'month' | 'compset'
  text?: 'trust' | 'impact' | 'detect' | 'rate' | 'close'
}

const SCENES: Scene[] = [
  { id: 'plano', ms: 2800, cam: { x: 301.16, y: 131.24, w: 677.68 }, content: 'login' },
  { id: 'login', ms: 3400, cam: { x: 1.72, y: -38.52, w: 1276.56 }, content: 'login', caption: 'login' },
  { id: 'metricas', ms: 4200, cam: { x: 175.9, y: 28.2, w: 1654.8 }, content: 'overview', highlights: true, caption: 'metrics' },
  { id: 'confianza', ms: 3600, text: 'trust' },
  { id: 'impacto', ms: 3600, text: 'impact' },
  { id: 'grafica', ms: 6200, cam: { x: 88.4, y: -15.2, w: 1103.2 }, content: 'overview', play: true, caption: 'month' },
  { id: 'detectar', ms: 3600, text: 'detect' },
  { id: 'compset', ms: 4200, cam: { x: -258.7, y: 50.3, w: 1497.2 }, content: 'compset', caption: 'compset' },
  { id: 'tarifa', ms: 4600, cam: { x: -65.6, y: -7.2, w: 1891.2, blur: 4.5, opacity: 0.45 }, content: 'compset', text: 'rate' },
  { id: 'completo', ms: 3800, cam: { x: 230.24, y: 95.84, w: 819.52 }, content: 'overview' },
  { id: 'cierre', ms: 0, text: 'close' },
]

const COPY = {
  es: {
    play: 'Reproducir storyboard',
    pause: 'Pausar',
    replay: 'Ver de nuevo',
    region: 'Storyboard de HotelliBI',
    captions: {
      login: 'Entrás, y tu hotel ya está ahí.',
      metrics: 'Ocupación, tarifa y revenue, de una sola mirada.',
      month: 'Mirá cómo se arma cada mes.',
      compset: 'Comparás tu hotel con quien quieras.',
    },
    trust: ['Tenemos clientes en todo el país', 'que confían en HotelliBI.'],
    impact: ['Cada noche sin vender', 'es plata que no vuelve.'],
    detect: ['Detectá a tiempo lo que', 'tu hotel necesita mejorar.'],
    rate: ['¿Tu tarifa es más alta', 'que la competencia?', 'HotelliBI te lo dice en ', '1 clic', '.'],
    close: ['HotelliBI es lo que tu hotel necesita', 'para sacar todo su potencial.'],
  },
  en: {
    play: 'Play storyboard',
    pause: 'Pause',
    replay: 'Watch again',
    region: 'HotelliBI storyboard',
    captions: {
      login: 'You sign in, and your hotel is already there.',
      metrics: 'Occupancy, rate and revenue at a glance.',
      month: 'Watch each month take shape.',
      compset: 'Compare your hotel with whoever you want.',
    },
    trust: ['We have clients across the country', 'who trust HotelliBI.'],
    impact: ['Every unsold night', 'is money that doesn’t come back.'],
    detect: ['Spot in time what', 'your hotel needs to improve.'],
    rate: ['Is your rate higher', 'than the competition?', 'HotelliBI tells you in ', '1 click', '.'],
    close: ['HotelliBI is what your hotel needs', 'to reach its full potential.'],
  },
} as const

const abs = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s })
const fade = (on: boolean, ms = 700): CSSProperties => ({ opacity: on ? 1 : 0, transition: `opacity ${ms}ms ease`, pointerEvents: on ? 'auto' : 'none' })

/* ---------- Login (Figma "Zoom y login", pasado a la escala de pantalla W0) ---------- */
const L = W0 / 1276.56
function Login() {
  const field = (top: number, label: string, value: string): ReactNode => (
    <div style={abs({ left: 411.48 * L, top: top * L, width: 453.6 * L, height: 58.32 * L, background: '#fff', border: `${L}px solid #dcdfe8`, borderRadius: 14.58 * L })}>
      <span style={abs({ left: 18.44 * L, top: -9.1 * L, fontSize: 14.58 * L, color: '#8a8fa8', background: 'transparent' })}>{label}</span>
      <span style={abs({ left: 18.44 * L, top: 16.82 * L, fontSize: 19.44 * L, color: '#0b1020', whiteSpace: 'nowrap' })}>{value}</span>
    </div>
  )
  return (
    <div style={abs({ inset: 0, background: '#faf8f8' })}>
      <p style={abs({ left: 638.28 * L, top: 87.48 * L, transform: 'translateX(-50%)', width: 453.6 * L, textAlign: 'center', fontSize: 40.5 * L, color: '#0b1020', margin: 0, lineHeight: 'normal' })}>
        hotelli<span style={{ color: '#e68125' }}>Bi</span>
      </p>
      <p style={abs({ left: 638.28 * L, top: 152.28 * L, transform: 'translateX(-50%)', width: 453.6 * L, textAlign: 'center', fontSize: 22.68 * L, color: '#6b7088', margin: 0, lineHeight: 'normal' })}>Entrá a tu panel</p>
      {field(236.52, 'EMAIL', 'hola@tuhotel.com')}
      {field(314.28, 'CONTRASEÑA', '••••••••')}
      <div style={abs({ left: 411.48 * L, top: 392.04 * L, width: 453.6 * L, height: 61.56 * L, background: '#0b1020', borderRadius: 16.2 * L })}>
        <span style={abs({ inset: 0, top: 17.82 * L, textAlign: 'center', fontSize: 21.06 * L, color: '#fff', lineHeight: 'normal' })}>Entrar</span>
      </div>
    </div>
  )
}

/* ---------- MacBook (Figma "Device/MacBook"), dibujado a W0 con el origen en la esquina de la pantalla ---------- */
function Mac({ content, highlights, play, url }: { content: Content; highlights: boolean; play: boolean; url: string }) {
  return (
    <>
      <div style={abs({ left: -33.6, top: -33.6, width: 1722, height: 1100.4, borderRadius: 42, background: 'linear-gradient(to bottom, #d9dce2, #aeb2bb)', boxShadow: '0 84px 189px #0000008c' })} />
      <div style={abs({ left: -16.8, top: -16.8, width: 1688.4, height: 1066.8, borderRadius: 25.2, background: '#050507' })} />
      <div style={abs({ left: -201.6, top: 1066.8, width: 2058, height: 31.5, borderRadius: '4.2px 4.2px 37.8px 37.8px', background: 'linear-gradient(to bottom, #e3e5ea, #8a8e98)' })} />
      <div style={abs({ left: 0, top: 0, width: W0, height: H0, background: '#fff', borderRadius: 12.6, overflow: 'hidden' })}>
        <div style={abs({ left: 0, top: 0, width: W0, height: 42, background: '#f1f1f4', fontSize: 21, color: '#222', whiteSpace: 'nowrap' })}>
          <span style={abs({ left: 25.2, top: 8.4 })}>Safari</span>
          <span style={abs({ left: 1554, top: 8.4 })}>9:41</span>
        </div>
        <div style={abs({ left: 0, top: 42, width: W0, height: 79.8, background: '#e9eaee' })}>
          {['dot-red', 'dot-yellow', 'dot-green'].map((n, i) => (
            <img key={n} src={`/storyboard/${n}.svg`} alt="" width={21} height={21} style={abs({ left: 25.2 + i * 35.7, top: 29.4, width: 21, height: 21 })} />
          ))}
          <div style={abs({ left: 480.9, top: 16.8, width: 693, height: 46.2, background: '#fff', border: '1px solid #d6d8de', borderRadius: 14.7 })}>
            <span style={abs({ left: 0, right: 0, top: 8.45, textAlign: 'center', fontSize: 23.1, color: '#111', lineHeight: 'normal' })}>{url}</span>
          </div>
        </div>
        <div style={abs({ left: 703.5, top: 0, width: 247.8, height: 37.8, background: '#050507', borderRadius: '0 0 23.1px 23.1px' })} />
        <div style={abs({ left: 0, top: 121.8, width: W0, height: 911.4, overflow: 'hidden', background: '#fff' })}>
          <div style={{ ...abs({ inset: 0 }), ...fade(content === 'login', 800) }}><Login /></div>
          <div style={{ ...abs({ left: 0, top: 0, width: W0 }), ...fade(content === 'overview', 800) }}>
            <DashboardLobby state={OVERVIEW} playDemo={play && content === 'overview'} />
          </div>
          <div style={{ ...abs({ left: 0, top: 0, width: W0 }), ...fade(content === 'compset', 800) }}>
            <DashboardLobby state={COMP_CABA} />
          </div>
          {[10.56, 418.98].map((left) => (
            <div
              key={left}
              style={{ ...abs({ left, top: 165.48, width: 397.856, height: 98.584, borderRadius: 16.8, border: '6.3px solid #e68125', filter: 'drop-shadow(0 0 25.2px #e681258c)' }), ...fade(highlights, 600) }}
            />
          ))}
        </div>
      </div>
    </>
  )
}

const capStyle: CSSProperties = { fontSize: 30, letterSpacing: '-0.015em', color: '#f4f1f1', textAlign: 'center', lineHeight: 'normal', margin: 0 }
const bigText: CSSProperties = { fontSize: 64, letterSpacing: '-0.025em', lineHeight: 1.16, color: '#f4f1f1', textAlign: 'center', margin: 0, whiteSpace: 'nowrap' }

export default function Storyboard() {
  const { language } = useLanguage()
  const c = COPY[language]
  const [idx, setIdx] = useState(0)
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'ended'>('idle')
  const hostRef = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0.5)

  useEffect(() => {
    const el = hostRef.current
    if (!el) return
    const measure = () => setK(el.clientWidth / STAGE_W)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Avance automático: cada escena dura `ms`; la última (cierre) se queda.
  useEffect(() => {
    if (status !== 'playing') return
    const scene = SCENES[idx]
    if (scene.ms === 0) {
      setStatus('ended')
      return
    }
    const t = window.setTimeout(() => setIdx((i) => i + 1), scene.ms)
    return () => window.clearTimeout(t)
  }, [status, idx])

  // Reproducción automática al llegar: arranca cuando el video está a la vista y se frena si te vas (salvo que lo hayas pausado vos).
  const manualPause = useRef(false)
  const started = useRef(false)
  useEffect(() => {
    const el = hostRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (manualPause.current) return
          if (!started.current) started.current = true
          setStatus((st) => (st === 'idle' || st === 'paused' ? 'playing' : st))
        } else {
          setStatus((st) => (st === 'playing' ? 'paused' : st))
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const start = useCallback(() => {
    manualPause.current = false
    setIdx(status === 'ended' ? 0 : idx)
    setStatus('playing')
  }, [status, idx])

  const scene = SCENES[idx]
  const cam = scene.cam
  const camDevice = [...SCENES].slice(0, idx + 1).reverse().find((s) => s.cam)?.cam ?? SCENES[0].cam!
  const showMac = Boolean(cam) && !(scene.text && scene.text !== 'rate')
  const macScene = [...SCENES].slice(0, idx + 1).reverse().find((s) => s.cam) ?? SCENES[0]
  const s = camDevice.w / W0
  const camBlur = cam?.blur ?? 0
  const camOpacity = showMac ? cam?.opacity ?? 1 : 0
  const showPlay = status === 'idle'
  const rate = c.rate

  return (
    <section id="storyboard" aria-label={c.region} className="relative bg-navy-deepest px-gutter py-16 sm:py-20">
      <div className="mx-auto w-full max-w-site">
        <div ref={hostRef} className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#000510]" style={{ aspectRatio: `${STAGE_W} / ${STAGE_H}` }}>
          <div style={{ fontFamily: FONT, position: 'absolute', left: 0, top: 0, width: STAGE_W, height: STAGE_H, transform: `scale(${k})`, transformOrigin: '0 0', background: '#000510', overflow: 'hidden' }}>
            {/* Resplandor detrás del MacBook */}
            <img src="/storyboard/glow.svg" alt="" width={1300} height={1030} style={{ ...abs({ left: -10, top: -155, width: 1300, height: 1030 }), ...fade(showMac, 900) }} />

            {/* MacBook con cámara */}
            <div style={{ ...abs({ left: 0, top: 0, width: STAGE_W, height: STAGE_H }), filter: camBlur ? `blur(${camBlur}px)` : 'none', opacity: camOpacity, transition: `opacity 900ms ease, filter 900ms ease` }}>
              <div
                style={{
                  ...abs({ left: 0, top: 0, width: W0, height: H0 }),
                  transformOrigin: '0 0',
                  transform: `translate(${camDevice.x}px, ${camDevice.y}px) scale(${s})`,
                  transition: `transform 1300ms ${EASE}`,
                }}
              >
                <Mac content={macScene.content ?? 'login'} highlights={Boolean(scene.highlights)} play={Boolean(scene.play) && status !== 'idle'} url={macScene.content === 'login' ? 'hotellibi.com/login' : 'hotellibi.com/lobby'} />
              </div>
            </div>

            {/* Subtítulo con velo */}
            <div style={{ ...abs({ left: 0, top: 550, width: STAGE_W, height: 170, background: 'linear-gradient(to bottom, #00051000, #000510cc)' }), ...fade(Boolean(scene.caption), 600) }} />
            {(['login', 'metrics', 'month', 'compset'] as const).map((key) => (
              <p key={key} style={{ ...capStyle, ...abs({ left: 140, top: 632, width: 1000, height: 40 }), ...fade(scene.caption === key, 600) }}>
                {c.captions[key]}
              </p>
            ))}

            {/* Frases */}
            {(['trust', 'impact', 'detect'] as const).map((key) => (
              <div key={key} style={{ ...abs({ inset: 0, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', justifyContent: 'center' }), ...fade(scene.text === key, 700) }}>
                {c[key].map((line) => (
                  <p key={line} style={bigText}>{line}</p>
                ))}
              </div>
            ))}
            <div style={{ ...abs({ inset: 0, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', justifyContent: 'center' }), ...fade(scene.text === 'rate', 700) }}>
              <p style={bigText}>{rate[0]}</p>
              <p style={bigText}>{rate[1]}</p>
              <p style={bigText}>
                {rate[2]}
                <span style={{ color: '#e68125' }}>{rate[3]}</span>
                {rate[4]}
              </p>
            </div>

            {/* Cierre */}
            <div style={{ ...abs({ inset: 0 }), ...fade(scene.text === 'close', 900) }}>
              <img src="/storyboard/glow-warm.svg" alt="" width={1420} height={740} style={abs({ left: -70, top: 360, width: 1420, height: 740 })} />
              <div style={abs({ inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 })}>
                {c.close.map((line) => (
                  <p key={line} style={{ ...bigText, fontSize: 52 }}>{line}</p>
                ))}
                <div style={{ height: 40 }} />
                <a
                  href="#demo"
                  tabIndex={scene.text === 'close' ? 0 : -1}
                  style={{ display: 'inline-flex', alignItems: 'center', padding: '20px 36px', borderRadius: 999, background: '#e68125', color: '#0b1020', fontSize: 24, lineHeight: 'normal', whiteSpace: 'pre', textDecoration: 'none' }}
                >
                  {'Join the waitlist  →'}
                </a>
              </div>
            </div>
          </div>

          {/* Controles (fuera del escenario escalado para que no cambien de tamaño) */}
          {showPlay && (
            <button type="button" onClick={start} aria-label={c.play} className="group absolute inset-0 flex items-center justify-center bg-[#000510]/35 transition-colors hover:bg-[#000510]/20 focus-visible:outline-none">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/95 text-[#0b1020] shadow-[0_10px_40px_rgb(0_0_0/0.45)] transition-transform duration-200 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-white sm:h-24 sm:w-24">
                <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8 sm:h-10 sm:w-10" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
              </span>
            </button>
          )}
          {(status === 'playing' || status === 'paused') && (
            <button
              type="button"
              onClick={() => {
                manualPause.current = status === 'playing'
                setStatus(status === 'playing' ? 'paused' : 'playing')
              }}
              aria-label={status === 'playing' ? c.pause : c.play}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {status === 'playing' ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
              )}
            </button>
          )}
          {status === 'ended' && (
            <button
              type="button"
              onClick={start}
              className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-sans text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></svg>
              {c.replay}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
