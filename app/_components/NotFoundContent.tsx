'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Página 404: fondo navy-deepest (#000510), "404" en Days One y flecha para volver al inicio.
export default function NotFoundContent() {
  const { t } = useLanguage()
  const n = t.notFound
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-navy-deepest px-gutter text-center">
      <p className="font-logo text-[clamp(96px,22vw,200px)] leading-none tracking-[-0.01em] text-on-dark-primary">
        404
      </p>
      <h1 className="mt-6 font-sans text-h3 font-medium text-on-dark-primary">{n.title}</h1>
      <p className="mt-3 max-w-sm font-sans text-body text-on-dark-secondary">{n.body}</p>
      <Link
        href="/"
        className="group mt-10 inline-flex items-center gap-3 rounded-full border border-white/15 px-6 py-3 font-sans text-[15px] font-medium text-on-dark-primary transition-colors hover:border-white/40 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-dark-primary"
      >
        <svg
          viewBox="0 0 20 20"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:-translate-x-1"
        >
          <path d="M16 10H4M9 5l-5 5 5 5" />
        </svg>
        {n.back}
      </Link>
    </main>
  )
}
