'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { WHATSAPP_NUMBER } from '@/lib/contact'

// Botón flotante de WhatsApp: aparece cuando el usuario pasó el 50% del scroll de la página.
const SHOW_AT = 0.5

export default function WhatsAppButton() {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setVisible(max > 0 && window.scrollY / max >= SHOW_AT)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // Sin número configurado no se publica en producción (evita un link roto).
  if (!WHATSAPP_NUMBER && process.env.NODE_ENV === 'production') return null

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t.whatsapp.message)}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.label}
      title={t.whatsapp.label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`whatsapp-fab${visible ? ' whatsapp-fab--visible' : ''}`}
    >
      <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden="true">
        <path d="M16.004 3.2C8.94 3.2 3.2 8.94 3.2 16c0 2.26.59 4.47 1.71 6.42L3.2 28.8l6.55-1.68A12.76 12.76 0 0 0 16 28.8h.004C23.06 28.8 28.8 23.06 28.8 16S23.06 3.2 16.004 3.2Zm0 23.42h-.003a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-3.89 1 1.04-3.79-.25-.39A10.56 10.56 0 0 1 5.4 16c0-5.85 4.76-10.6 10.61-10.6 5.84 0 10.6 4.75 10.6 10.6 0 5.85-4.76 10.62-10.6 10.62Zm5.81-7.94c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
      </svg>
    </a>
  )
}
