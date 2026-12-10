'use client'

import Image from 'next/image'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

export default function Footer() {
  const { t } = useLanguage()
  const f = t.footer
  return (
    <footer className="footer-rule relative flex min-h-screen flex-col justify-center overflow-hidden bg-navy-deepest px-gutter py-14 font-sans text-white">
      <div className="hero-glow" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-site">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h4 className="mb-4 text-xs font-bold tracking-widest text-on-dark-muted">{f.menu}</h4>
            <ul className="space-y-2.5 text-caption font-medium text-footer-link">
              <li><a href="#features" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{t.nav.features}</a></li>
              <li><a href="#demo" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.bookDemo}</a></li>
              <li><a href="/legal?tab=privacidad" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.privacy}</a></li>
              <li><a href="/legal?tab=terminos" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.terms}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold tracking-widest text-on-dark-muted">{f.contact}</h4>
            <ul className="space-y-2.5 text-caption font-medium text-footer-link">
              <li><a href="mailto:contacto@hotellibi.com" className="transition-colors duration-200 hover:text-white focus-visible:text-white">contacto@hotellibi.com</a></li>
              <li><a href="#" className="transition-colors duration-200 hover:text-white focus-visible:text-white">LinkedIn</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-bold tracking-widest text-on-dark-muted">{f.relatedProducts}</h4>
            <ul className="space-y-2.5 text-caption font-medium text-footer-link">
              <li><a href="https://bens.com.ar" target="_blank" rel="noopener noreferrer" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.bens}</a></li>
              <li><a href="https://hotellibi.com/login" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.partnerAccess}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-24">
          <Image
            src="/hotellibi-logo-blanco.svg"
            alt="hotelliBI"
            width={640}
            height={118}
            className="h-auto w-full max-w-2xl opacity-70"
          />
          <p className="mt-10 max-w-xl font-sans text-xs leading-[18px] text-on-dark-secondary">
            {f.tagline}
          </p>
        </div>

        <p className="mt-16 font-sans text-caption font-medium text-on-dark-muted opacity-40">{f.rights}</p>
      </div>
    </footer>
  )
}
