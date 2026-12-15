'use client'

// Source files are trimmed to their actual content bounding box (plus a small
// uniform margin) so object-fit: contain renders every logo at a consistent,
// comparable size within its slot — no per-file scale hacks needed.
// scale: ajuste óptico por logo. Los logos con emblema + texto chico (La Morada) o muy anchos con
// subtítulo (Palermo) se ven apretados a la altura común, así que se agrandan un poco.
const LOGO_FILES: { file: string; scale?: number }[] = [
  { file: 'Copia de BENS L´Hôtel Palermo logo blanco.png', scale: 1.2 },
  { file: 'Copia de Blanco_sinfondo_MEDIANO.png' },
  { file: 'Copia de La Morada positivo.png', scale: 1.7 },
  { file: 'Canning.png' },
  { file: 'a.png', scale: 1.15 },
  { file: 'fierro.png', scale: 1.15 },
  { file: 'Copia de BENS Recoleta Park logo blanco.png' },
  { file: 'ñiken.png' },
  { file: 'Morada Meliquina.png', scale: 1.7 },
]

const LOGOS = LOGO_FILES.map(({ file, scale }) => ({
  src: encodeURI(`/images/Home/carrousel-logo-hoteles/${file}`),
  scale: scale ?? 1,
}))

export default function LogoCarousel() {
  return (
    <div className="logo-carousel">
      {[0, 1].map((copy) => (
        <div key={copy} className="logo-carousel-group" aria-hidden={copy === 1}>
          {LOGOS.map(({ src, scale }) => (
            <span key={src} className="logo-carousel-slot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="logo-carousel-logo" style={{ ['--s' as string]: scale }} loading="eager" decoding="async" />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
