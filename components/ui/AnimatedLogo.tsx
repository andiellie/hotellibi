'use client'

import { useLayoutEffect, useRef } from 'react'

// Logo hotelliBI como texto real, recreado del Figma ("Logo Dark", node 188:4):
// Days One Regular, letter-spacing -0.01em, y la segunda "l" a 46/42 del tamaño (más alta).
// Animación de carga (ver .logo-letter en app/globals.css): primero aparecen las dos "ll"
// juntas a la izquierda y luego todas las letras se deslizan a la derecha hasta su lugar.

const LETTERS: { char: string; bar?: boolean; tall?: boolean }[] = [
  { char: 'h' },
  { char: 'o' },
  { char: 't' },
  { char: 'e' },
  { char: 'l', bar: true },
  { char: 'l', bar: true, tall: true },
  { char: 'i' },
  { char: 'B' },
  { char: 'I' },
]

// Tiempos (ms)
const BAR_GROW = 100 // primera "l"
const BAR_GROW_STEP = 150 // segunda "l"
const SPREAD_AT = 900 // (tras salir el preloader) todas las letras empiezan a deslizarse a su lugar

type Props = {
  /** Tamaño base en px (Figma: 42). 34px ≈ 143px de ancho, el tamaño del navbar. */
  size?: number
  className?: string
}

export default function AnimatedLogo({ size = 34, className }: Props) {
  const rootRef = useRef<HTMLSpanElement>(null)

  // Punto de partida de cada letra: las "ll" juntas en el borde izquierdo; el resto sale
  // desde ese mismo borde. --from-x = distancia (negativa) hasta su lugar final.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      let packedX = 0
      root.querySelectorAll<HTMLElement>('.logo-letter--bar').forEach((bar) => {
        bar.style.setProperty('--from-x', `${packedX - bar.offsetLeft}px`)
        packedX += bar.offsetWidth
      })
      root.querySelectorAll<HTMLElement>('.logo-letter:not(.logo-letter--bar)').forEach((el) => {
        el.style.setProperty('--from-x', `${-el.offsetLeft}px`)
      })
    }
    measure()
    document.fonts?.ready.then(measure)
  }, [size])

  let barIndex = 0

  return (
    <span
      ref={rootRef}
      role="img"
      aria-label="hotelliBI"
      className={`relative inline-flex items-baseline whitespace-nowrap font-logo leading-none text-on-dark-primary ${className ?? ''}`}
      style={{ fontSize: size, letterSpacing: '-0.01em' }}
    >
      {LETTERS.map(({ char, bar, tall }, i) => {
        const delay = bar ? `${BAR_GROW + barIndex++ * BAR_GROW_STEP}ms, ${SPREAD_AT}ms` : `${SPREAD_AT}ms`
        return (
          <span
            key={i}
            aria-hidden="true"
            className={`logo-letter inline-block${bar ? ' logo-letter--bar' : ''}`}
            style={{ animationDelay: delay, fontSize: tall ? `${46 / 42}em` : undefined }}
          >
            {char}
          </span>
        )
      })}
    </span>
  )
}
