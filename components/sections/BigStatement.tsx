'use client'

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

export default function BigStatement() {
  const { t } = useLanguage()
  const ref = useRef<HTMLHeadingElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="overflow-hidden px-gutter py-24 sm:py-32">
      <h2
        ref={ref}
        className="mx-auto max-w-site font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl lg:text-[48px] lg:leading-[56px] lg:tracking-[-0.96px]"
      >
        <span className={`block ${visible ? 'statement-blur-in' : 'opacity-0'}`}>
          {t.bigStatement.line1}
        </span>
        <span
          className={`block ${visible ? 'statement-blur-in' : 'opacity-0'}`}
          style={{ animationDelay: '200ms' }}
        >
          {t.bigStatement.line2}
        </span>
      </h2>
    </section>
  )
}
