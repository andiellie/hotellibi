import { cn } from '@/lib/utils'

// Orbit Glow Button: pill with a comet of light orbiting its border and a glow that
// intensifies on hover. Colours and size follow the Figma CTA "Button / Agenda tu Demo (Glow)"
// (tokens --color-cta-red / --color-cta-coral / --color-cta-orange, glass fill .orbit-glow__glass; see .orbit-glow in globals.css).

type OrbitGlowButtonProps = {
  label: string
  className?: string
} & (
  | { href: string; type?: never; busy?: never; arrow?: boolean }
  | { href?: undefined; type: 'submit' | 'button'; busy?: boolean; arrow?: boolean }
)

export default function OrbitGlowButton({ href, type, busy, arrow, label, className }: OrbitGlowButtonProps) {
  const cls = cn('orbit-glow relative inline-flex cursor-pointer rounded-full', className)
  const content = (
    <>
      {/* 1. Resplandor original: conic-gradient desenfocado con drop-shadows. Caja ampliada 60px
          (el gradiente se recorta al tamaño del botón) y máscara que solo vacía el interior, para no teñir el vidrio */}
      <span aria-hidden="true" className="orbit-glow__comet orbit-glow__glow orbit-glow__halo pointer-events-none absolute -inset-[60px] rounded-full" />
      {/* 2. Anillo: borde base rojo → naranja + cometa que orbita, recortados a un borde de 1.5px */}
      <span aria-hidden="true" className="orbit-glow__base orbit-glow__ring pointer-events-none absolute inset-0 rounded-full" />
      <span aria-hidden="true" className="orbit-glow__comet orbit-glow__ring pointer-events-none absolute inset-0 rounded-full" />
      {/* 3. Relleno de vidrio (glassmorphism, colores de la tarjeta "Ocupación mensual") + brillo superior */}
      <span aria-hidden="true" className="orbit-glow__glass pointer-events-none absolute inset-[1.5px] overflow-hidden rounded-full">
        <span className="absolute inset-x-0 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/[0.14] to-white/0" />
      </span>
      {/* 4. Contenido */}
      <span className="relative flex w-full items-center justify-center px-9 py-4 text-center font-sans text-sm font-normal leading-[19px] whitespace-nowrap text-white">
        {label}
        {arrow && (
          // Flecha estilo Morphicons (trazo redondeado): aparece a un costado del texto al hacer hover / foco
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="orbit-glow__arrow"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        )}
      </span>
    </>
  )
  return href !== undefined ? (
    <a href={href} className={cls}>{content}</a>
  ) : (
    <button type={type} className={cn(cls, 'disabled:cursor-progress disabled:opacity-80')} disabled={busy} aria-busy={busy}>{content}</button>
  )
}
