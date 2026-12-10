'use client'

import { useEffect, useId, useRef, useState } from 'react'

// Select con la estética de vidrio del formulario (el desplegable nativo no se puede estilizar igual
// en todos los navegadores). Accesible: patrón combobox + listbox, flechas/Enter/Escape/Home/End
// y búsqueda por letra. Un input oculto con `required` mantiene la validación nativa del form.

export type GlassSelectOption = { value: string; label: string }

type Props = {
  id: string
  name: string
  value: string
  placeholder: string
  options: GlassSelectOption[]
  onChange: (value: string) => void
  required?: boolean
}

export default function GlassSelect({ id, name, value, placeholder, options, onChange, required }: Props) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null

  // Cierra al hacer click fuera
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // Mantiene visible la opción activa al navegar con teclado
  useEffect(() => {
    if (!open || active < 0) return
    rootRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const openList = (index = selectedIndex >= 0 ? selectedIndex : 0) => {
    setActive(index)
    setOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (!option) return
    onChange(option.value)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (!open) openList()
        else setActive((i) => Math.min(last, i + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!open) openList()
        else setActive((i) => Math.max(0, i - 1))
        break
      case 'Home':
        if (open) { e.preventDefault(); setActive(0) }
        break
      case 'End':
        if (open) { e.preventDefault(); setActive(last) }
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (open && active >= 0) choose(active)
        else openList()
        break
      case 'Escape':
        if (open) { e.preventDefault(); setOpen(false) }
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const start = open ? active + 1 : 0
          const key = e.key.toLowerCase()
          const order = [...options.slice(start), ...options.slice(0, start)]
          const match = order.find((o) => o.label.toLowerCase().startsWith(key))
          if (match) {
            const index = options.indexOf(match)
            if (open) setActive(index)
            else onChange(match.value)
          }
        }
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`glass-field glass-field--select text-left${selected ? '' : ' glass-field--empty'}${open ? ' glass-field--open' : ''}`}
      >
        {selected ? selected.label : placeholder}
      </button>

      {/* Mantiene la validación nativa de `required` */}
      <input
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        value={value}
        required={required}
        onChange={() => {}}
        onInvalid={() => buttonRef.current?.focus()}
        className="pointer-events-none absolute bottom-0 left-1/2 h-px w-px opacity-0"
      />

      <ul
        id={listId}
        role="listbox"
        aria-labelledby={id}
        className={`glass-listbox${open ? ' glass-listbox--open' : ''}`}
      >
        {options.map((option, i) => (
          <li
            key={option.value}
            id={`${listId}-${i}`}
            data-index={i}
            role="option"
            aria-selected={option.value === value}
            onPointerEnter={() => setActive(i)}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(i)}
            className={`glass-option${i === active ? ' glass-option--active' : ''}${option.value === value ? ' glass-option--selected' : ''}`}
          >
            {option.label}
            {option.value === value && (
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
