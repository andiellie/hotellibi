'use client'

import BlurText from '@/components/ui/BlurText'
import OrbitGlowButton from '@/components/ui/OrbitGlowButton'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

export default function Hero() {
  const { t } = useLanguage()
  return (
    <section id="hero" className="px-gutter pb-24 pt-36 text-center sm:pt-52">
      <div className="mx-auto max-w-site">
        <BlurText
          as="h1"
          text={t.hero.title}
          effect="blur"
          animateBy="words"
          direction="top"
          trigger="load"
          delay={150}
          stepDuration={0.35}
          blur={10}
          distance={50}
          className="justify-center font-display font-medium text-5xl tracking-tight text-on-dark-primary sm:text-7xl lg:text-[72px] lg:leading-[80px] lg:tracking-[-3.6px]"
        />
        <p
          className="animate-fade-slide-up mx-auto mt-8 max-w-3xl font-sans text-lg leading-8 text-on-dark-secondary sm:text-xl"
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
