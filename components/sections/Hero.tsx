'use client'

import BlurText from '@/components/ui/BlurText'
import OrbitGlowButton from '@/components/ui/OrbitGlowButton'
import HeroBackground from '@/components/sections/HeroBackground'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { usePreloaderDone } from '@/lib/preloader'

export default function Hero() {
  const { t } = useLanguage()
  const preloaderDone = usePreloaderDone()
  return (
    <section id="hero" className="relative isolate flex min-h-[calc(100svh/var(--ui-zoom))] flex-col justify-center px-gutter pb-12 pt-[96px] text-center">
      <HeroBackground />
      <div className="mx-auto w-full max-w-site">
        <BlurText
          as="h1"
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
          className="mx-auto max-w-[10.8em] justify-center font-display font-normal text-[clamp(36px,6.4vh,48px)] leading-[1.1] tracking-tight text-on-dark-primary sm:text-[clamp(44px,7.5vh,72px)] lg:tracking-[-0.05em]"
        />
        <p
          className="animate-fade-slide-up mx-auto mt-8 max-w-2xl font-sans text-base leading-7 text-on-dark-secondary sm:text-lg lg:text-body lg:leading-6"
          style={{ animationDelay: '0.2s' }}
        >
          {t.hero.subtitle}
        </p>
        <div className="animate-fade-slide-up mt-12" style={{ animationDelay: '0.3s' }}>
          <OrbitGlowButton href="#demo" label={t.hero.cta} />
        </div>
      </div>
    </section>
  )
}
