'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

export default function Footer() {
  const { t } = useLanguage()
  const f = t.footer
  return (
    <footer className="footer-rule relative overflow-hidden bg-navy-deepest px-gutter py-12 sm:py-14 font-sans text-white">
      <div className="relative mx-auto w-full max-w-site">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
          <div>
            <h4 className="mb-3 text-xs font-bold tracking-widest text-on-dark-muted">{f.menu}</h4>
            <ul className="space-y-2 text-caption font-medium text-footer-link">
              <li><Link href="/#features" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{t.nav.features}</Link></li>
              <li><Link href="/#demo" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.bookDemo}</Link></li>
              <li><a href="/preguntas-frecuentes" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.faq}</a></li>
              <li><a href="/legal?tab=privacidad" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.privacy}</a></li>
              <li><a href="/legal?tab=terminos" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.terms}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold tracking-widest text-on-dark-muted">{f.contact}</h4>
            <ul className="space-y-2 text-caption font-medium text-footer-link">
              <li><a href="mailto:contacto@hotellibi.com" className="transition-colors duration-200 hover:text-white focus-visible:text-white">contacto@hotellibi.com</a></li>
              <li><a href="#" className="transition-colors duration-200 hover:text-white focus-visible:text-white">LinkedIn</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold tracking-widest text-on-dark-muted">{f.relatedProducts}</h4>
            <ul className="space-y-2 text-caption font-medium text-footer-link">
              <li><a href="https://bens.com.ar" target="_blank" rel="noopener noreferrer" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.bens}</a></li>
              <li><a href="https://hotellibi.com/login" className="transition-colors duration-200 hover:text-white focus-visible:text-white">{f.partnerAccess}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12">
          <Image
            src="/hotellibi-logo-blanco.svg"
            alt="hotelliBI"
            width={640}
            height={118}
            className="h-auto w-full max-w-[220px] opacity-70 sm:max-w-[260px]"
          />
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <p className="font-sans text-xs leading-[18px] text-on-dark-secondary">{f.tagline}</p>
            <p className="font-sans text-xs leading-[18px] text-on-dark-muted sm:text-right">{f.rights}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
