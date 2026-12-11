'use client'

import { useEffect, useRef, useState } from 'react'
import { markPreloaderDone } from '@/lib/preloader'

// ARCHIVADO — preloader anterior (línea que crece de izquierda a derecha + contador 0–100%).
// Ya no se usa; para volver a usarlo, importá este componente en app/layout.tsx en lugar de ReelPreloader.
// Sus estilos (.preloader__line, .preloader__count) siguen en app/globals.css.
//
// Full-screen intro: flat dark-blue background, a thin line that grows left → right and shifts
// from accent-red to brand-orange as it advances, plus a 0–100% counter. Styles: .preloader in globals.css.
const DURATION = 1100 // ms the line takes to fill
const EXIT = 500 // ms of the slide-up exit (matches .preloader--exit)

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export default function LinePreloader() {
  const lineRef = useRef<HTMLDivElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const [stage, setStage] = useState<'loading' | 'exit' | 'gone'>('loading')

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduced ? 400 : DURATION
    let raf = 0
    let exitTimer = 0
    const start = performance.now()

    const tick = (now: number) => {
      const p = easeInOut(Math.min(1, (now - start) / duration))
      lineRef.current?.style.setProperty('--progress', String(p))
      if (countRef.current) countRef.current.textContent = String(Math.round(p * 100))
      if (p < 1) {
        raf = requestAnimationFrame(tick)
        return
      }
      setStage('exit')
      markPreloaderDone()
      exitTimer = window.setTimeout(() => setStage('gone'), reduced ? 200 : EXIT)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(exitTimer)
    }
  }, [])

  if (stage === 'gone') return null

  return (
    <div
      className={`preloader${stage === 'exit' ? ' preloader--exit' : ''}`}
      role="progressbar"
      aria-label="Cargando HotelliBI"
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div ref={lineRef} className="preloader__line" />
      <p className="preloader__count font-logo" aria-hidden="true">
        <span ref={countRef}>0</span>%
      </p>
    </div>
  )
}
