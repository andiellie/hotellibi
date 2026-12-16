'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

// Ventana "navegador" con el dashboard adentro y la capa de guía de HotelliBI
// (Figma Guide/Highlight, Guide/Badge, Guide/Cursor, Guide/Bubble, Guide/StatusPill).
// Ubica anillos, badges, cursor y globo midiendo los elementos [data-guide] del dashboard,
// así funciona igual en escritorio, tablet y mobile.
//
// Cámara: en pantallas anchas hace zoom (`zoom`) centrado en el objetivo; en pantallas
// angostas la vista tiene alto fijo y el dashboard se desplaza para mostrar el objetivo.

export type GuideFrame = {
  rings: string[] // data-guide de los elementos a resaltar
  badges?: { target: string; n: number }[]
  cursor: string // data-guide donde se apoya el cursor
  tip: string
  zoom?: number // solo pantallas anchas
  tipAbove?: boolean // globo encima del cursor (cuando debajo hay un menú animado)
  ringPad?: number // aire entre el elemento y su anillo (px, por defecto 4)
  center?: boolean // centra el objetivo en la vista aunque se vea más allá del borde del dashboard
  camera?: string // data-guide que encuadra la cámara (si no, el primer anillo)
  tipAt?: string // data-guide bajo el cual se centra el globo aunque no haya anillo
  tipGap?: number // separación (px) entre el anclaje y el globo
  tipBeside?: boolean // globo al costado de la etiqueta del cursor (sin reubicarlo respecto del anillo)
  spotlight?: boolean // atenúa con un velo azul y blur todo lo que queda fuera de los anillos
  click?: boolean // animación de clic del cursor al llegar
  cursorDy?: number // desplaza el cursor hacia abajo (px locales)
  follow?: string // data-guide al que va el cursor mientras el dashboard anima (fase 'run' del Lobby); luego vuelve a `cursor`
}

type Rect = { x: number; y: number; w: number; h: number }
type Geo = {
  cam: string
  rings: Rect[]
  badges: { x: number; y: number; n: number }[]
  cursor: { x: number; y: number }
  tip: { x: number; y: number }
}

type Props = {
  frame: GuideFrame
  children: ReactNode // el dashboard
  paused: boolean
  onTogglePause: () => void
  labels: { guiding: string; paused: string; stop: string; resume: string }
  className?: string
  /** Dashboard limpio: oculta anillos, números, cursor y globo */
  bare?: boolean
}

const NARROW = '(max-width: 900px)'

// Velo con huecos armado con rectángulos (una grilla alrededor de los anillos): lo que queda dentro de un anillo
// no recibe velo ni blur. (clip-path con huecos no recortaba dentro del html con `zoom`.)
const spotRects = (rings: { x: number; y: number; w: number; h: number }[]) => {
  const B0 = -20
  const B1 = 4000
  const xs = [...new Set([B0, B1, ...rings.flatMap((r) => [Math.round(r.x), Math.round(r.x + r.w)])])].sort((a, b) => a - b)
  const ys = [...new Set([B0, B1, ...rings.flatMap((r) => [Math.round(r.y), Math.round(r.y + r.h)])])].sort((a, b) => a - b)
  const inside = (cx: number, cy: number) => rings.some((r) => cx > r.x && cx < r.x + r.w && cy > r.y && cy < r.y + r.h)
  const out: { x: number; y: number; w: number; h: number }[] = []
  for (let j = 0; j < ys.length - 1; j++) {
    let start: number | null = null
    for (let i = 0; i <= xs.length - 1; i++) {
      const veiled = i < xs.length - 1 && !inside((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)
      if (veiled && start === null) start = xs[i]
      if (!veiled && start !== null) {
        out.push({ x: start, y: ys[j], w: xs[i] - start, h: ys[j + 1] - ys[j] })
        start = null
      }
    }
  }
  return out
}

export default function GuideWindow({ frame, children, paused, onTogglePause, labels, className, bare = false }: Props) {
  const viewRef = useRef<HTMLDivElement>(null)
  const camRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [tipOn, setTipOn] = useState(false)

  const layout = useCallback(() => {
    const view = viewRef.current
    const cam = camRef.current
    const tipEl = tipRef.current
    if (!view || !cam || !tipEl) return
    const camRect = cam.getBoundingClientRect()
    const cur = camRect.width / cam.offsetWidth || 1 // escala actual (también a mitad de transición)
    const local = (key: string): Rect | null => {
      const el = cam.querySelector<HTMLElement>(`[data-guide="${key}"]`)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: (r.left - camRect.left) / cur, y: (r.top - camRect.top) / cur, w: r.width / cur, h: r.height / cur }
    }

    const W = view.clientWidth
    const H = view.clientHeight
    const CW = cam.offsetWidth
    const CH = cam.offsetHeight
    const narrow = window.matchMedia(NARROW).matches
    const focus = local(frame.camera ?? frame.rings[0] ?? frame.cursor) ?? { x: 0, y: 0, w: CW, h: CH }

    let sc = 1
    let tx = 0
    let ty = 0
    if (narrow) {
      ty = Math.min(0, Math.max(H - CH, -(focus.y + focus.h / 2 - H / 2)))
    } else {
      sc = frame.zoom ?? 1
      tx = Math.min(0, Math.max(W - CW * sc, -((focus.x + focus.w / 2) * sc - W / 2)))
      ty = Math.min(0, Math.max(H - CH * sc - 64, -((focus.y + focus.h / 2) * sc - H / 2)))
      if (frame.center) {
        tx = W / 2 - (focus.x + focus.w / 2) * sc
        ty = H / 2 - (focus.y + focus.h / 2) * sc
      }
    }
    const P = (x: number, y: number) => ({ x: x * sc + tx, y: y * sc + ty })
    const pad = frame.ringPad ?? 4
    const rings = frame.rings
      .map(local)
      .filter((r): r is Rect => !!r)
      .map((r) => {
        const a = P(r.x, r.y)
        return { x: a.x - pad, y: a.y - pad, w: r.w * sc + pad * 2, h: r.h * sc + pad * 2 }
      })
    const badges = (frame.badges ?? [])
      .map((b) => {
        const r = local(b.target)
        if (!r) return null
        const a = P(r.x, r.y)
        return { x: a.x - 12, y: a.y - 14, n: b.n }
      })
      .filter((b): b is { x: number; y: number; n: number } => !!b)

    const c = local(frame.cursor) ?? focus
    const cp = P(c.x + Math.min(c.w * 0.55, 140), c.y + c.h * 0.6 + (frame.cursorDy ?? 0))
    const cursor = { x: Math.max(4, Math.min(W - 30, cp.x)), y: Math.max(4, Math.min(H - 30, cp.y)) }

    const tw = tipEl.offsetWidth
    const th = tipEl.offsetHeight
    let x = cursor.x + (narrow ? 34 : 112)
    if (x + tw > W - 8) x = cursor.x - tw - 14
    x = Math.max(8, Math.min(W - tw - 8, x))
    let y = frame.tipAbove
      ? Math.max(8, cursor.y - th - 10)
      : Math.min(H - th - 8, Math.max(8, cursor.y + 12))

    // Que el globo no tape el elemento resaltado ni el cursor: prueba arriba/abajo/derecha/izquierda del anillo.
    const tipRect = frame.tipAt ? local(frame.tipAt) : null
    const tipBox = tipRect ? (() => { const a = P(tipRect.x, tipRect.y); return { x: a.x, y: a.y, w: tipRect.w * sc, h: tipRect.h * sc } })() : null
    const anchors = tipBox ? [tipBox] : rings
    if (anchors.length && !frame.tipBeside) {
      const u = anchors.reduce((a, r) => {
        const x1 = Math.min(a.x, r.x)
        const y1 = Math.min(a.y, r.y)
        const x2 = Math.max(a.x + a.w, r.x + r.w)
        const y2 = Math.max(a.y + a.h, r.y + r.h)
        return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }
      })
      const cr = { x: cursor.x - 4, y: cursor.y - 4, w: narrow ? 34 : 124, h: 34 }
      const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
      const fits = (p: { x: number; y: number }) =>
        p.x >= 8 && p.y >= 8 && p.x + tw <= W - 8 && p.y + th <= H - 8 &&
        !hit({ x: p.x, y: p.y, w: tw, h: th }, u) && !hit({ x: p.x, y: p.y, w: tw, h: th }, cr)
      const cx = Math.max(8, Math.min(W - tw - 8, u.x + u.w / 2 - tw / 2))
      const cy = Math.max(8, Math.min(H - th - 8, u.y + u.h / 2 - th / 2))
      const gap = frame.tipGap ?? 10
      const above = { x: cx, y: u.y - th - gap }
      const below = { x: cx, y: u.y + u.h + gap }
      const cands = [
        ...(frame.tipAbove ? [above, below] : [below, above]),
        { x: u.x + u.w + 10, y: cy },
        { x: u.x - tw - 10, y: cy },
      ]
      const ok = cands.find(fits)
      if (ok) {
        x = ok.x
        y = ok.y
      }
    }

    setGeo({ cam: `translate(${tx}px, ${ty}px) scale(${sc})`, rings, badges, cursor, tip: { x, y } })
  }, [frame])

  useLayoutEffect(() => {
    setTipOn(false)
    layout()
    // segunda pasada cuando la cámara terminó de moverse (las medidas ya no cambian)
    const t = window.setTimeout(layout, 1150)
    const id = requestAnimationFrame(() => setTipOn(true))
    const ro = new ResizeObserver(() => layout())
    if (viewRef.current) ro.observe(viewRef.current)
    return () => {
      window.clearTimeout(t)
      cancelAnimationFrame(id)
      ro.disconnect()
    }
  }, [layout])

  // Cursor en vivo: acompaña al elemento que se mueve (cabezal de la línea de tiempo) y vuelve al botón.
  useEffect(() => {
    const follow = frame.follow
    const view = viewRef.current
    const cam = camRef.current
    const cur = cursorRef.current
    if (!follow || !view || !cam || !cur) return
    let raf = 0
    let pos: { x: number; y: number } | null = null
    const tick = () => {
      // El dashboard marca con data-follow-on cuándo el cursor debe ir al elemento `follow`
      const run = !!cam.querySelector('[data-follow-on="true"]')
      const flip = run && follow === 'jump'
      const el = cam.querySelector<HTMLElement>(`[data-guide="${run ? follow : frame.cursor}"]`)
      cur.classList.toggle('gw-cursor--flip', flip)
      if (el) {
        const vr = view.getBoundingClientRect()
        const k = vr.width / view.clientWidth || 1
        const r = el.getBoundingClientRect()
        const W = view.clientWidth
        const H = view.clientHeight
        // En la fecha de la línea de tiempo el cursor apunta hacia arriba, fijo en el borde derecho (el texto
        // cambia de ancho) y con la etiqueta de HotelliBI alineada verticalmente debajo de la punta.
        const target = flip
          ? { x: (r.right - vr.left) / k - 34, y: (r.bottom - vr.top) / k + 8 }
          : run
            ? { x: (r.left - vr.left + r.width * 0.62) / k - 3, y: (r.top - vr.top + r.height * 0.8) / k - 2 }
            : { x: (r.left - vr.left + r.width / 2) / k - 3, y: (r.top - vr.top + r.height / 2) / k - 2 }
        target.x = Math.max(4, Math.min(W - (flip ? 52 : 30), target.x))
        target.y = Math.max(4, Math.min(H - 30, target.y))
        pos = pos ? { x: pos.x + (target.x - pos.x) * 0.14, y: pos.y + (target.y - pos.y) * 0.14 } : target
        cur.style.transform = `translate(${pos.x}px, ${pos.y}px)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [frame])

  return (
    <div className={`gw ${className ?? ''}`}>
      <div className="gw-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="gw-url">
          hotellibi <b>/ lobby</b>
        </span>
      </div>
      <div ref={viewRef} className="gw-view" data-paused={paused}>
        <div ref={camRef} className="gw-cam" style={geo ? { transform: geo.cam } : undefined}>
          {children}
        </div>
        <div className="gw-ov" data-bare={bare} aria-hidden="true">
          {frame.spotlight &&
            geo &&
            geo.rings.length > 0 &&
            spotRects(geo.rings).map((r, i) => (
              <div key={`${frame.rings.join('|')}-${i}`} className="gw-spot" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />
            ))}
          {geo?.rings.map((r, i) => (
            <div key={i} className="gw-ring" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />
          ))}
          {geo?.badges.map((b, i) => (
            <span key={`b${i}`} className="gw-badge" style={{ left: b.x, top: b.y }}>
              {b.n}
            </span>
          ))}
          <div ref={tipRef} className="gw-tip" data-on={tipOn} data-empty={!frame.tip} style={geo ? { left: geo.tip.x, top: geo.tip.y } : undefined}>
            {frame.tip}
          </div>
          <div ref={cursorRef} className={`gw-cursor${frame.follow ? ' gw-cursor--live' : ''}`} style={geo && !frame.follow ? { transform: `translate(${geo.cursor.x}px, ${geo.cursor.y}px)` } : undefined}>
            {frame.click && <span key={`click-${frame.cursor}`} className="gw-click" aria-hidden="true" />}
            <svg className={frame.click ? 'gw-press' : undefined} width="26" height="26" viewBox="0 0 26 26">
              <path d="M3 2 L22 9 L13 12.5 L9.5 22 Z" fill="#1f3bc4" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            <span className="gw-chip">
              <i />
              HotelliBI
            </span>
          </div>
        </div>
      </div>
      <div className="gw-guide">
        <span className="gw-gi" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path d="M2 12 L6 7 L9 9.5 L14 3" />
          </svg>
        </span>
        <span>{paused ? labels.paused : labels.guiding}</span>
        <button type="button" onClick={onTogglePause} aria-pressed={paused}>
          {paused ? labels.resume : labels.stop}
        </button>
      </div>
    </div>
  )
}
