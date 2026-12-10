import { cn } from '@/lib/utils'

// Orbit Glow Button: pill with a comet of light orbiting its border and a glow that
// intensifies on hover. Colours and size follow the Figma CTA "Button / Agenda tu Demo (Glow)"
// (tokens --color-cta-blue / --color-cta-orange / --color-near-black, see .orbit-glow in globals.css).

type OrbitGlowButtonProps = {
  href: string
  label: string
  className?: string
}

export default function OrbitGlowButton({ href, label, className }: OrbitGlowButtonProps) {
  return (
    <a href={href} className={cn('orbit-glow relative inline-flex rounded-full', className)}>
      {/* 1. Resplandor: conic-gradient desenfocado con drop-shadows azul/naranja */}
      <span aria-hidden="true" className="orbit-glow__comet orbit-glow__glow pointer-events-none absolute inset-0 rounded-full" />
      {/* 2. Anillo: borde base azul → naranja + cometa que orbita, visibles como borde de 1.5px */}
      <span aria-hidden="true" className="orbit-glow__base pointer-events-none absolute inset-0 rounded-full" />
      <span aria-hidden="true" className="orbit-glow__comet pointer-events-none absolute inset-0 rounded-full" />
      {/* 3. Relleno interior + brillo superior */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-[1.5px] overflow-hidden rounded-full bg-near-black">
        <span className="absolute inset-x-0 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/[0.18] to-white/0" />
      </span>
      {/* 4. Contenido */}
      <span className="relative px-9 py-4 font-sans text-base font-semibold leading-[19px] whitespace-nowrap text-white">
        {label}
      </span>
    </a>
  )
}
