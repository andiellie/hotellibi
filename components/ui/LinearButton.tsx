'use client'

import { cn } from '@/lib/utils'

// Figma: "Button / Agenda tu Demo (Glow)" (HotelliBI-REAL, node 68:1056).
// Pill on #0A0A0D with a 1.5px blue → orange gradient stroke, a top-half white sheen,
// and a blue (top-left) + orange (bottom-right) outer glow.

type CommonProps = {
  children: React.ReactNode
  className?: string
}

type LinkProps = CommonProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

type ButtonProps = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }

// Figma strokes are inside the 201×51 frame, so padding = 36/16 minus the 1.5px border.
const baseClasses =
  'relative inline-flex items-center justify-center overflow-hidden rounded-full border-[1.5px] border-solid border-transparent px-[34.5px] py-[14.5px] font-sans text-[16px] font-semibold leading-[normal] whitespace-nowrap text-white transition hover:scale-105 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6BBFFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0D]'

const glowStyle: React.CSSProperties = {
  background:
    'linear-gradient(#0A0A0D, #0A0A0D) padding-box, linear-gradient(90deg, rgba(107, 191, 255, 0.9), rgba(255, 143, 41, 0.9)) border-box',
  boxShadow:
    '0px 4px 10px 0px rgba(0, 0, 0, 0.5), 8px 8px 36px 0px rgba(255, 143, 41, 0.4), -6px -6px 36px 0px rgba(107, 191, 255, 0.45)',
}

function Sheen() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/[0.18] to-white/0"
    />
  )
}

export default function LinearButton({ children, className, href, style, ...props }: LinkProps | ButtonProps) {
  if (href) {
    const anchorProps = props as React.AnchorHTMLAttributes<HTMLAnchorElement>
    // New-tab links must not give the opened page access to window.opener (reverse tabnabbing).
    const rel = anchorProps.target === '_blank'
      ? [anchorProps.rel, 'noopener', 'noreferrer'].filter(Boolean).join(' ')
      : anchorProps.rel
    return (
      <a href={href} className={cn(baseClasses, className)} style={{ ...glowStyle, ...style }} {...anchorProps} rel={rel}>
        <Sheen />
        <span className="relative">{children}</span>
      </a>
    )
  }

  return (
    <button
      className={cn(baseClasses, className)}
      style={{ ...glowStyle, ...style }}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      <Sheen />
      <span className="relative">{children}</span>
    </button>
  )
}
