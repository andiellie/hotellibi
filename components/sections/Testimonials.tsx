'use client'

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Testimonios: un solo componente con tarjeta de vidrio (mismo fondo violeta que Métricas clave / Features)
// que va cambiando de testimonio solo. Los testimonios se apilan en la misma celda del grid, así la
// altura es la del más largo y no hay saltos. Cambian solos, sin controles: se pausan al pasar el mouse o
// enfocar la tarjeta (WCAG 2.2.2). Con prefers-reduced-motion no avanzan: se muestran todos apilados.

const INTERVAL = 8000
const SWAP = 600

function Stars({ active }: { active: boolean }) {
  return (
    <div className="flex gap-1 text-amber-400" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={`${i}-${active}`}
          viewBox="0 0 20 20"
          width="20"
          height="20"
          fill="currentColor"
          className={active ? 'animate-star-drop-from-below' : undefined}
          style={active ? { animationDelay: `${(4 - i) * 80}ms` } : undefined}
        >
          <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.8L10 14.9l-5.2 2.62.99-5.8-4.21-4.1 5.82-.85z" />
        </svg>
      ))}
    </div>
  )
}

export default function Testimonials({ id = 'testimonios' }: { id?: string }) {
  const { t } = useLanguage()
  const tm = t.testimonials
  const items = tm.items
  const [index, setIndex] = useState(0)
  const [hovering, setHovering] = useState(false) // mouse o foco dentro
  const [inView, setInView] = useState(false)
  const [reduced, setReduced] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  // Solo avanza mientras la sección está en pantalla
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const observer = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const running = !hovering && inView && !reduced
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % items.length), INTERVAL)
    return () => window.clearTimeout(timer)
  }, [running, index, items.length])

  return (
    <section id={id} className="px-gutter py-24 sm:py-32" aria-roledescription="carousel" aria-label={tm.label}>
      <div className="mx-auto max-w-site">
        <h2 className="mb-10 text-center font-display text-3xl font-normal tracking-tight text-on-dark-primary sm:mb-12 sm:text-4xl">
          {tm.heading}
        </h2>

        <div
          ref={rootRef}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setHovering(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHovering(false)}
          className="relative mx-auto max-w-3xl rounded-[20px] border border-[#61ade6]/50 p-6 shadow-[0_30px_40px_0_rgba(79,69,219,0.10)] sm:p-10"
        >
          {/* Vidrio — mismo fondo violeta que Métricas clave */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[20px] bg-[linear-gradient(180deg,rgba(139,123,255,0.1),rgba(97,173,230,0.04))] backdrop-blur-[18px]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]" />

          {/* Testimonios apilados en la misma celda */}
          <div className={reduced ? 'relative flex flex-col gap-10' : 'relative grid'} aria-live="off">
            {items.map((item, i) => {
              const active = reduced || i === index
              return (
                <figure
                  key={item.name}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} / ${items.length}`}
                  aria-hidden={!active}
                  inert={!active}
                  className={`m-0 flex flex-col ${reduced ? '' : 'col-start-1 row-start-1'}`}
                  style={{
                    opacity: active ? 1 : 0,
                    transform: active ? 'none' : 'translateY(8px)',
                    transition: reduced ? 'none' : `opacity ${SWAP}ms ease, transform ${SWAP}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                    transitionDelay: active && !reduced ? '150ms' : '0ms',
                  }}
                >
                  <Stars active={active && inView} />
                  <blockquote className="m-0 mt-5 font-sans text-base leading-7 text-on-dark-secondary lg:text-[17px]">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-12 flex-none items-center justify-center rounded-full bg-gradient-to-r from-[#61ade6] to-[#8b7bff] font-sans text-sm font-bold text-white"
                    >
                      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5v.5H4V20z" />
                      </svg>
                    </span>
                    <span>
                      <span className="block font-sans font-bold text-on-dark-primary">{item.name}</span>
                      <span className="block font-sans text-caption font-medium text-on-dark-secondary">{item.role}</span>
                    </span>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
