'use client'

import { useEffect, useRef } from 'react'

// Fondo del hero: navy casi negro, halos suaves y dos líneas curvas luminosas detrás del contenido
// (una azul, una rojo → naranja del design system) que aparecen y desaparecen lento, una vez más
// arriba y otra más abajo. Las líneas viven siempre debajo del CTA (la capa arranca bajo el botón).
// Puramente decorativo; los estilos de color viven aquí porque son gradientes SVG.

const SVG_PROPS = {
  className: 'absolute inset-0 h-full w-full',
  viewBox: '0 0 1440 760',
  preserveAspectRatio: 'xMidYMid slice',
  fill: 'none',
} as const

// Las líneas viven en una franja baja (debajo del CTA), así que usan su propio lienzo, anclado arriba
const LINES_SVG_PROPS = { ...SVG_PROPS, viewBox: '0 0 1440 320', preserveAspectRatio: 'xMidYMin slice' } as const

export default function HeroBackground() {
  const linesRef = useRef<HTMLDivElement>(null)

  // La capa de líneas empieza justo debajo del CTA: las líneas nunca pasan por el botón.
  useEffect(() => {
    const layer = linesRef.current
    const bg = layer?.parentElement
    const cta = layer?.closest('section')?.querySelector<HTMLElement>('.orbit-glow')
    if (!layer || !bg || !cta) return
    const place = () => {
      const top = cta.getBoundingClientRect().bottom - bg.getBoundingClientRect().top
      layer.style.top = `${Math.round(top + 28)}px`
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(bg)
    ro.observe(cta)
    return () => ro.disconnect()
  }, [])

  return (
    <div aria-hidden="true" className="hero-bg pointer-events-none absolute inset-x-0 top-0 -bottom-32 -z-10 overflow-hidden">
      <svg {...SVG_PROPS}>
        <defs>
          {/* Halos */}
          <radialGradient id="hero-haze-blue" cx="62%" cy="62%" r="45%">
            <stop offset="0%" stopColor="#2a3f8f" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#2a3f8f" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-haze-warm" cx="72%" cy="78%" r="35%">
            <stop offset="0%" stopColor="var(--color-brand-orange)" stopOpacity="0.10" />
            <stop offset="100%" stopColor="var(--color-brand-orange)" stopOpacity="0" />
          </radialGradient>

        </defs>

        <rect width="1440" height="760" fill="url(#hero-haze-blue)" />
        <rect width="1440" height="760" fill="url(#hero-haze-warm)" />

      </svg>

      <div ref={linesRef} className="hero-lines absolute inset-x-0 bottom-0 top-[70%]">
        <svg {...LINES_SVG_PROPS}>
          <defs>
            {/* Trazos: se encienden en el centro y se desvanecen en los extremos */}
            <linearGradient id="hero-line-blue" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4f7dff" stopOpacity="0" />
              <stop offset="30%" stopColor="#4f7dff" stopOpacity="0.55" />
              <stop offset="62%" stopColor="#6b9bff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#4f7dff" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id="hero-line-warm" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="5%" stopColor="var(--color-accent-red)" stopOpacity="0" />
              <stop offset="35%" stopColor="var(--color-accent-red)" stopOpacity="0.7" />
              <stop offset="65%" stopColor="var(--color-brand-orange)" stopOpacity="0.75" />
              <stop offset="100%" stopColor="var(--color-brand-orange)" stopOpacity="0.1" />
            </linearGradient>

            <filter id="hero-line-glow" x="-10%" y="-50%" width="120%" height="200%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            {/* El trazo central también se difumina: la línea se ve como luz, no como un filo */}
            <filter id="hero-line-soft" x="-10%" y="-100%" width="120%" height="300%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>

          {/* Línea azul */}
          <g className="hero-line hero-line--blue">
            <path className="hero-line__glow" d="M-80 230 C 420 225, 900 175, 1520 20" stroke="url(#hero-line-blue)" strokeWidth="16" filter="url(#hero-line-glow)" opacity="0.6" />
            <path d="M-80 230 C 420 225, 900 175, 1520 20" stroke="url(#hero-line-blue)" strokeWidth="2.5" filter="url(#hero-line-soft)" />
          </g>

          {/* Línea rojo → naranja */}
          <g className="hero-line hero-line--warm">
            <path className="hero-line__glow" d="M160 320 C 600 305, 1020 255, 1520 110" stroke="url(#hero-line-warm)" strokeWidth="16" filter="url(#hero-line-glow)" opacity="0.55" />
            <path d="M160 320 C 600 305, 1020 255, 1520 110" stroke="url(#hero-line-warm)" strokeWidth="2.5" filter="url(#hero-line-soft)" />
          </g>
        </svg>
      </div>
    </div>
  )
}
