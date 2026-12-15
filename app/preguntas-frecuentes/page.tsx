import type { Metadata } from 'next'
import Footer from '@/components/layout/Footer'
import FaqView from './FaqView'
import { translations } from '@/lib/i18n/translations'
import { SITE_URL } from '@/lib/site'

const es = translations.es.faqPage

export const metadata: Metadata = {
  title: 'Preguntas frecuentes | HotelliBI',
  description: es.intro,
  alternates: { canonical: `${SITE_URL}/preguntas-frecuentes` },
}

// Datos estructurados (FAQPage) para buscadores, con el texto en español
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: es.items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function PreguntasFrecuentesPage() {
  return (
    <>
      <div className="site-shell min-h-screen">
        <FaqView />
      </div>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  )
}
