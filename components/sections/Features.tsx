'use client'

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Cards de beneficios — Figma "Glass cards" (node 2147:274): card de vidrio con ícono animado.
// Los tres íconos se dibujan al entrar en pantalla (en cadena) y de nuevo al pasar el mouse
// (Rest → Active, 0.7s ease-out). Layout: 1 columna en mobile, 3 desde 768px (breakpoints de Figma).
// Formas de los íconos copiadas de los SVG de Figma (public/images/benefits/*.svg).

const STAGGER = 180 // ms entre cards en la entrada

const C = '#C9D3EA'
const ORANGE = '#E68125'
const BLUE = '#61ADE6'

function BarsIcon({ delay }: { delay: number }) {
  const d = (n: number) => ({ '--d': `${delay + n}ms` }) as React.CSSProperties
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" overflow="visible">
      <rect x="3.5" y="19.75" width="17" height="1.5" rx="0.75" fill={C} fillOpacity="0.45" />
      <rect className="bi-draw bi-bar" style={d(0)} x="4.5" y="14" width="3.4" height="6" rx="1.3" fill={C} fillOpacity="0.38" />
      <rect className="bi-draw bi-bar" style={d(90)} x="10.3" y="10.5" width="3.4" height="9.5" rx="1.3" fill={C} fillOpacity="0.62" />
      <rect className="bi-draw bi-bar" style={d(180)} x="16.1" y="6.5" width="3.4" height="13.5" rx="1.3" fill={ORANGE} />
      <circle className="bi-draw bi-pop" style={d(420)} cx="17.8" cy="3.6" r="1.5" fill={ORANGE} />
    </svg>
  )
}

function BenchmarkIcon({ delay }: { delay: number }) {
  const d = (n: number) => ({ '--d': `${delay + n}ms` }) as React.CSSProperties
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" overflow="visible">
      <rect x="3.25" y="3.5" width="1.5" height="16.5" rx="0.75" fill={C} fillOpacity="0.55" />
      <rect x="4" y="19.25" width="16.5" height="1.5" rx="0.75" fill={C} fillOpacity="0.55" />
      <rect className="bi-draw bi-line" style={d(0)} x="4" y="11.5" width="16.5" height="1.4" rx="0.7" fill={BLUE} fillOpacity="0.85" />
      <circle className="bi-draw bi-pop" style={d(150)} cx="8.6" cy="15.6" r="1.7" fill={C} fillOpacity="0.6" />
      <circle className="bi-draw bi-pop" style={d(250)} cx="12.6" cy="13.6" r="1.7" fill={C} fillOpacity="0.6" />
      <circle className="bi-draw bi-pop" style={d(350)} cx="19.4" cy="14.6" r="1.7" fill={C} fillOpacity="0.6" />
      <circle className="bi-draw bi-pop" style={d(480)} cx="15.8" cy="7.6" r="2" stroke={ORANGE} strokeWidth="1.2" />
      <circle className="bi-draw bi-pop" style={d(480)} cx="15.8" cy="7.6" r="2.3" fill={ORANGE} />
    </svg>
  )
}

function CalendarIcon({ delay }: { delay: number }) {
  const d = (n: number): React.CSSProperties => ({ ['--d' as string]: `${delay + n}ms` })
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" overflow="visible">
      <rect x="4.25" y="5.75" width="15.5" height="14" rx="2.65" stroke={C} strokeOpacity="0.85" strokeWidth="1.5" />
      <rect x="3.8" y="9.1" width="16.4" height="1.5" fill={C} fillOpacity="0.55" />
      <rect className="bi-draw bi-ring" style={d(0)} x="7.45" y="3.2" width="1.5" height="3.4" rx="0.75" fill={C} />
      <rect className="bi-draw bi-ring" style={d(80)} x="15.05" y="3.2" width="1.5" height="3.4" rx="0.75" fill={C} />
      <rect className="bi-draw bi-pop" style={d(180)} x="6.6" y="12.2" width="2.8" height="2.8" rx="1" fill={C} fillOpacity="0.38" />
      <rect className="bi-draw bi-pop" style={d(250)} x="10.6" y="12.2" width="2.8" height="2.8" rx="1" fill={C} fillOpacity="0.5" />
      <rect className="bi-draw bi-pop" style={d(320)} x="14.6" y="12.2" width="2.8" height="2.8" rx="1" fill={C} fillOpacity="0.62" />
      <rect className="bi-draw bi-pop" style={d(390)} x="6.6" y="16" width="2.8" height="2.8" rx="1" fill={C} fillOpacity="0.75" />
      <rect className="bi-draw bi-pop" style={d(460)} x="10.6" y="16" width="2.8" height="2.8" rx="1" fill={ORANGE} />
    </svg>
  )
}

const ICONS = [BarsIcon, BenchmarkIcon, CalendarIcon]

export default function Features() {
  const { t } = useLanguage()
  const features = t.features.items
  const gridRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [playKeys, setPlayKeys] = useState([0, 0, 0])
  // Mientras es true el ícono espera su turno en la cadena de entrada; tras un hover reproduce sin espera.
  const [intro, setIntro] = useState([true, true, true])

  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          setPlayKeys([1, 1, 1])
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const replay = (index: number) => {
    if (!visible) return
    setPlayKeys((prev) => prev.map((k, i) => (i === index ? k + 1 : k)))
    setIntro((prev) => prev.map((v, i) => (i === index ? false : v)))
  }

  return (
    <section id="features" className="px-gutter py-24 sm:py-32">
      <div className="mx-auto max-w-site">
        <div className="mb-12 text-center sm:mb-16">
          <h2 className="font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl lg:text-[48px] lg:leading-[56px] lg:tracking-[-0.96px]">{t.features.heading}</h2>
          <p className="mt-5 font-sans text-lg text-on-dark-secondary lg:text-body">
            {t.features.subheading}
          </p>
        </div>

        <div ref={gridRef} className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
          {features.map((feature, index) => {
            const Icon = ICONS[index]
            const iconDelay = intro[index] ? 500 + index * STAGGER : 0
            return (
              <article
                key={index}
                onMouseEnter={() => replay(index)}
                className="group relative flex flex-col gap-6 rounded-[20px] border border-[#61ade6]/50 p-6 shadow-[0_30px_40px_0_rgba(79,69,219,0.10)] transition duration-300 hover:-translate-y-1 hover:border-[#61ade6]/80 hover:shadow-[0_30px_50px_0_rgba(79,69,219,0.22)] sm:p-8 md:gap-8 md:p-6 lg:p-8"
                style={visible ? { animation: 'fade-slide-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both', animationDelay: `${index * STAGGER}ms` } : { opacity: 0 }}
              >
                {/* Vidrio — mismo fondo violeta que la ventana de Métricas clave (.gw) */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[20px] bg-[linear-gradient(180deg,rgba(139,123,255,0.1),rgba(97,173,230,0.04))] backdrop-blur-[18px]" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]" />

                {/* Ícono */}
                <div className="relative flex size-14 shrink-0 items-center justify-center overflow-clip rounded-2xl border border-white/[0.12] shadow-[0_10px_24px_-12px_rgba(97,173,230,0.45)]">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/10 to-white/[0.03]" />
                  <span key={playKeys[index]} className="relative flex">
                    <Icon delay={visible ? iconDelay : 0} />
                  </span>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]" />
                </div>

                {/* Texto */}
                <div className="relative flex flex-col gap-3 [word-break:break-word]">
                  <h3 className="font-sans text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#f4f1f1] lg:text-[26px]">
                    {feature.title}
                  </h3>
                  <p className="font-sans text-[15px] leading-[1.6] text-[#b4b8cc] lg:text-base">
                    {feature.description}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
