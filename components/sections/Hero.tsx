'use client'

import { useEffect, useRef } from 'react'
import BlurText from '@/components/ui/BlurText'
import OrbitGlowButton from '@/components/ui/OrbitGlowButton'
import HeroBackground from '@/components/sections/HeroBackground'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { usePreloaderDone } from '@/lib/preloader'

export default function Hero() {
  const { t } = useLanguage()
  const preloaderDone = usePreloaderDone()
  const biRef = useRef<HTMLSpanElement>(null)
  const tagRef = useRef<HTMLParagraphElement>(null)

  // "AI powered tool" mide lo mismo de ancho que el "BI" final de hotelliBI (un poco menos, con un piso de 13 px para que siga siendo legible).
  useEffect(() => {
    const bi = biRef.current
    const tag = tagRef.current
    if (!bi || !tag) return
    const fit = () => {
      tag.style.fontSize = '100px'
      const natural = tag.getBoundingClientRect().width
      const target = bi.getBoundingClientRect().width
      if (natural > 0 && target > 0) tag.style.fontSize = `${Math.max(13, (88 * target) / natural)}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(bi)
    return () => ro.disconnect()
  }, [])
  return (
    <section id="hero" className="relative isolate flex min-h-[calc(100svh/var(--ui-zoom))] flex-col justify-center px-gutter pb-12 pt-[96px] text-center">
      <HeroBackground />
      <div className="mx-auto w-full max-w-site">
        <div className="animate-fade-slide-up mb-6 flex justify-center" style={{ animationDelay: '0.1s' }}>
          <div className="flex flex-col items-end gap-3">
            <p ref={tagRef} className="ai-blink flex w-max items-center gap-[0.5em] whitespace-nowrap font-sans text-sm font-medium leading-snug tracking-[0.01em] text-on-dark-primary">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.1em] shrink-0 text-[#8b7bff]">
                <path d="M12 0c.6 6.6 4.8 11.4 12 12-7.2.6-11.4 5.4-12 12-.6-6.6-4.8-11.4-12-12C7.2 11.4 11.4 6.6 12 0Z" fill="currentColor" />
              </svg>
              AI powered tool
            </p>
            <h1 className="font-logo text-[clamp(4rem,9vw,7rem)] leading-none tracking-[-0.01em] text-white">
              hotelli<span ref={biRef}>BI</span>
            </h1>
          </div>
        </div>
        <BlurText
          as="h2"
          paused={!preloaderDone}
          text={t.hero.title}
          effect="blur"
          animateBy="words"
          direction="top"
          trigger="load"
          delay={260}
          stepDuration={0.6}
          blur={10}
          distance={50}
          className="mx-auto max-w-[22em] justify-center font-display font-normal text-[clamp(1.25rem,2.2vw,1.75rem)] leading-[1.3] tracking-tight text-on-dark-primary"
        />
        <div className="animate-fade-slide-up mt-10" style={{ animationDelay: '0.3s' }}>
          <OrbitGlowButton href="#demo" label={t.hero.cta} />
        </div>
      </div>
    </section>
  )
}
