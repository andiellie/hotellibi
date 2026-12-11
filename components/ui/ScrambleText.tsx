'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Texto que "gira" como un reloj / tablero de aeropuerto: cada letra recorre números y letras al azar
// y se asienta, de izquierda a derecha, en la letra real. Cada letra mantiene el ancho de la final
// para que el texto no salte ni cambie de renglón mientras gira.

const POOL = '0123456789012345678901234567890ABCDEFGHJKLMNPRSTUVWXYZ%$#'
const SPIN_START = 150 // ms hasta que arranca el giro
const SETTLE_BASE = 650 // ms en que se asienta la primera letra
const SETTLE_STEP = 45 // ms extra por cada letra siguiente
const TICK = 55 // ms entre cambios de símbolo

type Props = {
  text: string
  /** Arranca el giro cuando pasa a true. Antes, el texto queda oculto. */
  play: boolean
  className?: string
  delay?: number
}

export default function ScrambleText({ text, play, className, delay = 0 }: Props) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const words = text.split(' ')
  const [run, setRun] = useState(0) // cada hover suma uno y repite el giro
  const runningRef = useRef(false)

  // Fija el ancho de cada letra al de la letra real.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const lock = () => {
      root.querySelectorAll<HTMLElement>('[data-ch]').forEach((el) => {
        el.style.width = ''
        el.textContent = el.dataset.ch ?? ''
        el.style.width = `${el.getBoundingClientRect().width}px`
      })
    }
    lock()
    document.fonts?.ready.then(lock)
  }, [text])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !play) return
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-ch]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((n) => (n.textContent = n.dataset.ch ?? ''))
      return
    }

    let raf = 0
    const start = performance.now() + (run === 0 ? delay : 0)
    runningRef.current = true
    const lastTick = new Array(nodes.length).fill(0)

    const frame = (now: number) => {
      const elapsed = now - start
      let pending = 0
      nodes.forEach((n, i) => {
        const real = n.dataset.ch ?? ''
        if (elapsed >= SETTLE_BASE + i * SETTLE_STEP) {
          if (n.textContent !== real) n.textContent = real
          return
        }
        pending++
        if (elapsed >= SPIN_START && now - lastTick[i] >= TICK) {
          lastTick[i] = now
          n.textContent = POOL[Math.floor(Math.random() * POOL.length)]
        }
      })
      if (pending > 0) raf = requestAnimationFrame(frame)
      else runningRef.current = false
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      runningRef.current = false
    }
  }, [play, delay, text, run])

  return (
    <span
      ref={rootRef}
      className={className}
      aria-label={text}
      onMouseEnter={() => {
        if (play && !runningRef.current) setRun((r) => r + 1)
      }}
      style={{ opacity: play ? 1 : 0, transition: 'opacity 0.3s ease' }}
    >
      {words.map((word, w) => (
        <span key={w}>
          {/* cada palabra no se parte entre renglones */}
          <span className="whitespace-nowrap">
            {Array.from(word).map((ch, i) => (
              <span key={i} aria-hidden="true" data-ch={ch} className="inline-block text-center">
                {ch}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  )
}
