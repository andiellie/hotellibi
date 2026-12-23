'use client'
/* eslint-disable @next/next/no-img-element -- SVG estáticos del mockup, tamaños exactos del diseño */

import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react'
import { Arimo } from 'next/font/google'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Preview del mail semanal en un iPhone con scrolljacking (Figma "Mockup iPhone", 2189:274).
// La pista mide 3 × 100vh; el escenario queda fijo y cada tramo de scroll sube el mail
// dentro del teléfono (Agosto → Septiembre → Glosario) mientras avanza el riel de pasos.
// El teléfono se dibuja a 880 px (medida del diseño) y se escala con --k al ancho disponible.

const arimo = Arimo({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], display: 'swap' })

const COPY = {
  es: {
    heading: 'Abrís cada lunes este mail.',
    body: 'El resumen de tu hotel cada lunes en tu correo, al comenzar tu mañana.',
  },
  en: {
    heading: 'You open this email every Monday.',
    body: 'Your hotel’s summary every Monday in your inbox, at the start of your morning.',
  },
} as const

// Desplazamiento del mail dentro del teléfono por paso (px de diseño, medidos en Figma)
// Posiciones de lectura del mail (px de diseño): encabezado + KPIs, gráfico de agosto, detalle de agosto, septiembre, glosario
const STOPS = [0, 640, 1060, 1505, 2000]
const TOTAL_VH = 9 // pantallas de scroll que dura todo el recorrido: más alto = scrolljacking más lento
const MOVE = 0.06 // fracción del recorrido que dura cada desplazamiento entre posiciones
const smooth = (t: number) => t * t * (3 - 2 * t)
// Al final del tramo el iPhone sube rápido y desaparece (en ~0,9 de pantalla de scroll)
const EXIT_FROM = 1 - 0.9 / (TOTAL_VH - 1)
const HOLD = (EXIT_FROM - (STOPS.length - 1) * MOVE) / STOPS.length
// Avance del scroll (0–1) → desplazamiento del mail. Pausa de lectura en cada posición.
const SEGMENTS: [number, number, number, number][] = STOPS.slice(1).map((to, i) => {
  const start = (i + 1) * HOLD + i * MOVE
  return [start, start + MOVE, STOPS[i], to]
})
function offsetAt(p: number) {
  let off = 0
  for (const [a, b, from, to] of SEGMENTS) {
    if (p >= b) off = to
    else if (p > a) return from + (to - from) * smooth((p - a) / (b - a))
  }
  return off
}
const PHONE_W = 880
const SLOT_H = 1114

const AUG_BARS = [53.302, 89.547, 117.264, 132.189, 149.245, 159.906, 144.981, 166.302, 138.585, 95.944, 110.868, 127.925, 106.604, 95.944, 117.264, 132.189, 123.661, 106.604, 138.585, 153.51, 170.566, 166.302, 174.83, 166.302, 149.245, 138.585, 123.661, 132.189, 117.264, 102.34, 85.283]
const SEP_BARS = [166.302, 89.547, 38.377, 102.34, 117.264, 123.661, 110.868, 81.019, 74.623, 127.925, 95.944, 81.019, 74.623, 144.981, 196.151, 181.227, 166.302, 132.189, 89.547, 81.019, 110.868, 159.906, 166.302, 153.51, 123.661, 117.264, 89.547, 102.34, 81.019, 99.76]
const DAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S']

function Bars({ data, left0, step, width, last }: { data: number[]; left0: number; step: number; width: number; last: 'aug' | 'sep' }) {
  return (
    <>
      {data.map((h, i) => {
        const isLast = i === data.length - 1
        return (
          <div
            key={i}
            className="absolute rounded-t-[3.634px]"
            style={{
              left: left0 + step * i,
              top: 254.4 - h,
              height: h,
              width,
              background: isLast && last === 'sep' ? 'linear-gradient(to bottom, #d85a30, #d85a30d9)' : 'linear-gradient(to bottom, #d85a30e6, #d85a309e)',
              boxShadow: isLast ? '0 3.634px 9.691px 0 #1c6bf24d' : undefined,
            }}
          />
        )
      })}
    </>
  )
}

function DayAxis({ count, firstDay, left0, step, font }: { count: number; firstDay: number; left0: number; step: number; font: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const letter = DAYS[(firstDay + i) % 7]
        const bold = letter === 'V' || letter === 'S'
        const x = left0 + step * i
        return (
          <span key={i}>
            <span
              className="absolute -translate-x-1/2 text-center leading-[normal]"
              style={{ left: x, top: 258.03, width: 24.228, height: 12.114, fontSize: 9.691, color: '#8c949e' }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span
              className={`absolute -translate-x-1/2 text-center leading-[normal] ${bold ? 'font-bold' : ''}`}
              style={{ left: x, top: 273.78, width: 24.228, height: 14.537, fontSize: font, color: bold ? '#0b0d12' : '#8c949e' }}
            >
              {letter}
            </span>
          </span>
        )
      })}
    </>
  )
}

function Legend({ left, top, solidTop, dashTop, gap }: { left: number; top: number; solidTop?: number; dashTop?: number; gap?: number }) {
  const solid = (
    <div className="flex items-center gap-[7.268px]">
      <span className="size-[12.114px] shrink-0 rounded-[2.423px] bg-[#d85a30]" />
      <span className="whitespace-nowrap text-[12.114px] leading-[normal] text-[#5b5f6b]">Esta semana</span>
    </div>
  )
  const dashed = (
    <div className="flex items-center gap-[7.268px]">
      <span className="relative block h-0 w-[16.96px] shrink-0" style={{ top: 0 }}>
        <img src="/mail/legend-dash.svg" alt="" className="absolute left-0 top-0 block max-w-none" style={{ width: 16.96, height: 'auto' }} />
      </span>
      <span className="whitespace-nowrap text-[12.114px] leading-[normal] text-[#5b5f6b]">Semana pasada</span>
    </div>
  )
  if (gap !== undefined) {
    return (
      <div className="absolute flex items-center" style={{ left, top, gap }}>
        {solid}
        {dashed}
      </div>
    )
  }
  return (
    <>
      <div className="absolute" style={{ left, top: solidTop ?? top }}>{solid}</div>
      <div className="absolute" style={{ left: 507.58, top: dashTop ?? top }}>{dashed}</div>
    </>
  )
}

function Chart({ month }: { month: 'aug' | 'sep' }) {
  const aug = month === 'aug'
  return (
    <div className="relative h-[290.738px] w-full shrink-0 overflow-clip rounded-[9.691px] bg-[#f8f5f5]">
      {[
        { y: 254.4, t: 247.13, l: '0%', c: '#d4d9e0e6' },
        { y: 201.09, t: 193.83, l: '25%', c: '#d4d9e080' },
        { y: 147.79, t: 140.52, l: '50%', c: '#d4d9e080' },
        { y: 94.49, t: 87.22, l: '75%', c: '#d4d9e080' },
        { y: 41.19, t: 33.92, l: '100%', c: '#0b0d12' },
      ].map((g) => (
        <span key={g.l}>
          <div className="absolute h-[1.211px] w-[588.744px]" style={{ left: 41.19, top: g.y, background: g.c }} />
          <span
            className={`absolute -translate-x-full text-right leading-[normal] ${g.l === '100%' && !aug ? 'font-bold' : ''}`}
            style={{ left: 36.34, top: g.t, width: 31.497, height: 14.537, fontSize: 10.903, color: g.l === '100%' ? (aug ? '#10131a' : '#000510') : '#8c949e' }}
          >
            {g.l}
          </span>
        </span>
      ))}
      {aug ? (
        <Bars data={AUG_BARS} left0={45.46} step={18.99} width={10.445} last="aug" />
      ) : (
        <Bars data={SEP_BARS} left0={45.6} step={19.6247} width={10.794} last="sep" />
      )}
      {aug ? (
        <div className="absolute" style={{ left: 41.19, top: 109.41, width: 569.75, height: 102.373 }}>
          <img src="/mail/line-week.svg" alt="" className="absolute block max-w-none" style={{ inset: '-0.89% -0.16%', width: '100.32%', height: '101.78%' }} />
        </div>
      ) : (
        <div className="absolute" style={{ left: 41.19, top: 83.83, width: 569.12, height: 117.466 }}>
          <img src="/mail/line-month.svg" alt="" className="absolute block max-w-none" style={{ inset: '-0.77% -0.16%', width: '100.32%', height: '101.54%' }} />
        </div>
      )}
      {aug ? <Legend left={394.92} top={15.14} solidTop={15.14} dashTop={14.54} /> : <Legend left={394.92} top={15.75} gap={21.805} />}
      {aug ? (
        <DayAxis count={31} firstDay={6} left0={50.68} step={18.99} font={9.691} />
      ) : (
        <DayAxis count={30} firstDay={2} left0={51} step={19.6247} font={10.903} />
      )}
    </div>
  )
}

type Row = { label: string; value: string; delta?: string; deltaSize?: number }
function Detail({ title, rows, dark, height }: { title: string; rows: Row[]; dark: string; height?: number }) {
  return (
    <div
      className="flex w-[317.389px] shrink-0 flex-col gap-[9.691px] rounded-[12.114px] border-[1.211px] border-solid border-[#e5e8ed] bg-white p-[16.96px]"
      style={{ height }}
    >
      <p className="font-bold leading-[normal] text-[15.143px]" style={{ color: dark }}>{title}</p>
      {rows.map((r, i) => (
        <div key={i} className="flex w-[283.47px] shrink-0 items-start justify-between overflow-clip bg-white text-[13.325px] leading-[normal]">
          <p className="text-[#5b5f6b]">{r.label}</p>
          <p className="text-right font-bold" style={{ color: dark }}>
            {r.value}
            {r.delta && <span className="text-[10.903px] text-[#026140]">{r.delta}</span>}
          </p>
        </div>
      ))}
    </div>
  )
}

const OCC_ROWS: Row[] = [
  { label: 'Ocupación (%)', value: '58.42%', delta: ' (▲ +7.17pts)' },
  { label: 'LYSD', value: '28.08%' },
  { label: 'Ocupación (RN)', value: '640 RN', delta: ' (▲ +40 RN)' },
  { label: 'LYSD', value: '560 RN' },
  { label: 'Goal Occ (% & RN)', value: '78.97% · 661 RN' },
  { label: 'PLUG', value: '+20.55% · +172 RN' },
  { label: 'ALOS / LW', value: '3.43 / 2.50' },
]
const REV_ROWS: Row[] = [
  { label: 'Revenue', value: '$70,000', delta: ' (▲ +$12,361.35)' },
  { label: 'LYSD', value: '$81,493.04' },
  { label: 'ADR', value: '$170', delta: ' (▲ +10)' },
  { label: 'LYSD', value: '$180' },
  { label: 'Goal Revenue', value: '$115,014.00' },
  { label: 'PLUG', value: '$21,159.61' },
  { label: 'RevPAR', value: '$60' },
]

function Kpi({ label, value, delta, valueColor }: { label: string; value: string; delta: string; valueColor: string }) {
  return (
    <div className="flex w-[202.305px] shrink-0 flex-col items-start gap-[6.057px] overflow-clip rounded-[14.537px] bg-[#f8f5f5] p-[16.96px]">
      <p className="text-[11.508px] tracking-[1.2114px] text-[#5b5f6b]">{label}</p>
      <p className="text-[23.017px]" style={{ color: valueColor }}>{value}</p>
      <p className="text-[12.72px] text-[#026140]">{delta}</p>
    </div>
  )
}

function MonthBlock({ month }: { month: 'aug' | 'sep' }) {
  const aug = month === 'aug'
  const dark = aug ? '#0b0d12' : '#000510'
  const kpis = aug
    ? [['OCUPACIÓN', '58.42%', '▲ +7.17 pts vs LW'], ['ON THE BOOKS', '489 RN', '▲ +60 RN vs LW'], ['REVENUE', '$93,854.39', '▲ +$12,361.35 vs LW']]
    : [['OCUPACIÓN', '46.79%', '▲ +3.95 pts vs LW'], ['ON THE BOOKS', '489 RN', '▲ +32 RN vs LW'], ['REVENUE', '$87,569.42', '▲ +$6,547.74 vs LW']]
  const name = aug ? 'Agosto 2026' : 'Septiembre 2026'
  return (
    <div className="flex w-[726.845px] shrink-0 flex-col items-start rounded-t-[19.383px] bg-white">
      <div className="relative h-[128.409px] w-full shrink-0 rounded-t-[19.383px] bg-white">
        <div className="absolute left-0 top-0 h-[3.634px] w-[726.845px] bg-[#000510]" />
        <p className="absolute left-[38.77px] top-[29.07px] whitespace-nowrap text-[12.114px] font-bold leading-[normal] tracking-[7.2684px] text-[#000510]">RESUMEN MENSUAL</p>
        <p className="absolute left-[38.77px] top-[71.47px] whitespace-nowrap text-[29.074px] font-bold leading-[normal] text-[#000510]">{name}</p>
      </div>
      <div className="flex w-full shrink-0 items-start gap-[16.96px] overflow-clip bg-white px-[38.765px] py-[29.074px] font-bold leading-[normal]">
        {kpis.map(([l, v, d]) => (
          <Kpi key={l} label={l} value={v} delta={d} valueColor={dark} />
        ))}
      </div>
      <div
        className="flex w-full shrink-0 flex-col items-start bg-white px-[38.765px] pb-[29.074px] pt-[19.383px]"
        style={{ gap: aug ? 16.96 : 26.651 }}
      >
        <div className="flex w-[649.315px] shrink-0 items-center justify-between overflow-clip whitespace-nowrap leading-[normal]">
          <p className="text-[19.383px] font-bold text-[#000510]">{name} · Evolución de ocupación</p>
          <p className="text-[12.114px] text-[#8c949e]">Tipo de cambio: 1 USD = 1.488,45 ARS</p>
        </div>
        <Chart month={month} />
        <div className="flex w-full shrink-0 items-start gap-[14.537px] whitespace-nowrap bg-white">
          <Detail title="Ocupación" rows={OCC_ROWS} dark={dark} height={aug ? 254.396 : undefined} />
          <Detail title="Revenue & ADR" rows={REV_ROWS} dark={dark} height={aug ? 254.396 : undefined} />
        </div>
      </div>
    </div>
  )
}

const GLOSSARY: { term: string; bold: string; text: string }[] = [
  { term: 'LYSD', bold: 'Last Year Same Day', text: 'Mismo día, año anterior.' },
  { term: 'LW', bold: 'Last Week', text: 'Semana pasada.' },
  { term: 'RN', bold: 'Room Nights', text: 'Noches vendidas.' },
  { term: 'ADR', bold: 'Average Daily Rate', text: 'Tarifa promedio diaria.' },
  { term: 'RevPAR', bold: 'Revenue per Available Room', text: 'Ingreso por habitación disponible.' },
  { term: 'ALOS', bold: 'Average Length of Stay', text: 'Estadía promedio.' },
  { term: 'Goal Occ / Goal Revenue', bold: '', text: 'Objetivo del mes de ocupación — Objetivo de revenue.' },
  { term: 'PLUG', bold: '', text: 'Brecha entre el objetivo del mes y lo real o proyectado.' },
]

function Glossary() {
  return (
    <div className="flex w-[726.845px] shrink-0 flex-col items-start px-[38.765px] py-[29.074px]">
      <div className="flex h-[194.213px] w-full shrink-0 flex-col items-start gap-[13.955px] rounded-[11.63px] border-[1.163px] border-solid border-[#e5e8ed] bg-white pb-[18.607px] pl-[18.607px] pr-[18.607px] pt-[13.955px]">
        <p className="whitespace-nowrap text-[10.467px] font-bold leading-[normal] tracking-[1.163px] text-[#6b707d]">GLOSARIO</p>
        <div className="flex w-[586.128px] shrink-0 flex-col items-start text-[8.141px] leading-[17.444px] text-[#888e9d]">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="flex w-[586.128px] shrink-0 items-start gap-[18.607px] overflow-clip">
              <p className="w-[197.702px] shrink-0 font-bold">{g.term}</p>
              <p className="w-[369.819px] shrink-0 whitespace-pre-wrap">
                {g.bold && <span className="font-bold">{g.bold} </span>}
                <span className={g.bold ? 'italic' : 'italic'}>{g.bold ? '— ' : ''}{g.text}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Email() {
  return (
    <div className={`${arimo.className} flex w-[804.375px] shrink-0 flex-col items-start bg-white p-[38.765px]`}>
      <div className="flex w-[726.845px] shrink-0 flex-col items-center justify-end rounded-[19.383px] bg-white">
        {/* Paso 0 · Header */}
        <div className="flex w-[726.845px] shrink-0 flex-col items-start overflow-clip bg-white">
          <div
            className="relative h-[208.362px] w-full shrink-0 overflow-clip rounded-t-[19.383px]"
            style={{ background: 'linear-gradient(to top, #000512 -2.685%, #0e1348)' }}
          >
            <div className="absolute left-[38.77px] top-[89.64px] flex flex-col items-start">
              <div className="flex flex-col items-start gap-[9.691px]">
                <p className="whitespace-nowrap text-[12.114px] font-bold leading-[normal] tracking-[7.2684px] text-[#f8f5f5]">REPORTE SEMANAL</p>
                <p className="h-[39.976px] w-[496.677px] whitespace-nowrap text-[38.765px] font-bold leading-[normal] text-[#f8f5f5]">Hotel Loft Puerto Madero</p>
              </div>
              <p className="mt-[9.691px] whitespace-pre text-[15.748px] leading-[normal] text-[#adb5c7]">{' 3 de Agosto 2026'}</p>
            </div>
          </div>
        </div>
        {/* Paso 1 · Agosto */}
        <div className="flex w-[726.845px] shrink-0 flex-col items-start overflow-clip bg-white">
          <MonthBlock month="aug" />
        </div>
        {/* Paso 2 · Septiembre */}
        <div className="flex w-[726.845px] shrink-0 flex-col items-start overflow-clip bg-white">
          <div className="h-[96.913px] w-[726.845px] shrink-0 p-[12.114px]" />
          <MonthBlock month="sep" />
        </div>
        {/* Paso 3 · Glosario */}
        <Glossary />
        {/* Paso 4 · Footer */}
        <div className="flex w-full shrink-0 items-center justify-between overflow-clip rounded-b-[19.383px] bg-[#000510] px-[37.214px] py-[23.259px] leading-none text-white">
          <div className="flex h-[26.748px] items-center gap-[9.304px]">
            <p className="whitespace-nowrap text-[12.792px] leading-[normal]">Desarrollado por</p>
            <p className="font-logo not-italic">
              <span className="text-[16.281px]">hotel</span>
              <span className="text-[18.607px]">l</span>
              <span className="text-[16.281px]">iBi</span>
            </p>
          </div>
          <p className="font-logo whitespace-pre text-[13.955px] not-italic leading-[normal]">{'BENS  ·  Hotelería Inteligente'}</p>
        </div>
      </div>
    </div>
  )
}

function Phone({ offset }: { offset: number }) {
  const icon = (src: string, size: number) => <img src={src} alt="" className="block max-w-none" style={{ width: size, height: size }} />
  return (
    <div className="absolute left-0 top-0 overflow-clip bg-black" style={{ width: PHONE_W, height: 1816.375, borderRadius: 144.375 }}>
      {/* 3-frame: biseles */}
      <div className="absolute left-0 top-0" style={{ width: PHONE_W, height: 1816.375 }}>
        <div className="absolute border-solid" style={{ inset: 3.44, borderWidth: 8.938, borderColor: '#f7f7f7', borderRadius: 140.938 }} />
        <div className="absolute border-solid" style={{ inset: 0, borderWidth: 3.438, borderColor: '#9d9d9d', borderRadius: 144.375 }} />
        <div className="absolute border-solid" style={{ inset: '4.12px 3.44px 3.44px 3.44px', borderWidth: 3.438, borderColor: '#dfdedb', borderRadius: 141.625, filter: 'blur(1.031px)' }} />
        <div className="absolute border-solid" style={{ inset: 15.81, borderWidth: 1.375, borderColor: '#646464', borderRadius: 128.563, opacity: 0.8, filter: 'blur(0.688px)' }} />
      </div>

      {/* Pantalla */}
      <div className="absolute overflow-clip bg-white" style={{ inset: 37.81, borderRadius: 113.438 }}>
        <div className="absolute left-0 top-0 flex flex-col items-center overflow-clip bg-white" style={{ width: 804.375, height: 1748.815 }}>
          {/* Barra de estado: fija arriba */}
          <div className="absolute left-0 top-0 z-20 flex w-full items-center justify-between bg-white" style={{ padding: '38.018px 40.019px 44.021px 64.03px' }}>
              <p className="whitespace-nowrap text-black" style={{ fontFamily: 'var(--font-sf), -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif', fontSize: 28.013, fontWeight: 590, letterSpacing: '1%' }}>10:01</p>
              <img src="/mail/right-side.svg" alt="" className="block max-w-none" style={{ width: 131.047, height: 22.01 }} />
            </div>

          {/* Capa que sube con el scroll: navegación + encabezado de Gmail + mail */}
          <div className="absolute left-0 overflow-hidden" style={{ top: 115.04, width: 804.375, height: 1740.75 - 115.04 }}>
            <div className="absolute left-0 top-0 flex w-full flex-col items-start will-change-transform" style={{ transform: `translate3d(0, ${-offset}px, 0)`, transition: 'transform 0.12s linear' }}>
            <div className="flex w-full shrink-0 items-center justify-between bg-white" style={{ paddingBottom: 24.011 }}>
              {icon('/mail/chevron-left.svg', 80.037)}
              <div className="flex items-center" style={{ gap: 48.022, padding: '16.007px 32.015px 16.007px 0' }}>
                {icon('/mail/archive.svg', 48.022)}
                {icon('/mail/delete.svg', 48.022)}
                {icon('/mail/mark-unread.svg', 48.022)}
                {icon('/mail/more.svg', 48.022)}
              </div>
            </div>

          <div className="flex w-full shrink-0 flex-col items-start bg-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
            <div className="flex w-full shrink-0 items-end" style={{ gap: 16.007, padding: '0 32.015px 56.026px' }}>
              <div className="flex min-w-px flex-1 items-end">
                <p className="min-w-px flex-1 text-[#202124]" style={{ fontSize: 44.021, lineHeight: '64.03px' }}>Hotellibi Weekly report - Hotel Loft Puerto Madero</p>
              </div>
              {icon('/mail/important.svg', 48.022)}
              {icon('/mail/starred.svg', 48.022)}
            </div>
            <div className="flex w-full shrink-0 items-start" style={{ gap: 24.011, padding: '0 32.015px 48.022px' }}>
              <div className="flex min-w-px flex-1 items-start" style={{ gap: 32.015 }}>
                <div className="shrink-0 bg-[#000510]" style={{ width: 80.037, height: 80.037, borderRadius: 40.019 }} />
                <div className="flex min-w-px flex-1 flex-col items-start" style={{ gap: 14.007 }}>
                  <div className="flex w-full items-center whitespace-nowrap leading-[normal]" style={{ gap: 8.004 }}>
                    <p className="min-w-px flex-1 overflow-hidden text-ellipsis text-[#202124]" style={{ fontSize: 28.013 }}>Hotellibi Report</p>
                    <p className="shrink-0 text-[#5f6368]" style={{ fontSize: 24.011 }}>8:58 AM</p>
                  </div>
                  <div className="flex items-end" style={{ gap: 4.002 }}>
                    <p className="whitespace-nowrap leading-[normal] text-[#5f6368]" style={{ fontSize: 24.011 }}>to me</p>
                    {icon('/mail/arrow-down.svg', 24.011)}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center" style={{ gap: 40.019 }}>
                {icon('/mail/mood.svg', 48.022)}
                {icon('/mail/reply-top.svg', 48.022)}
                {icon('/mail/more.svg', 48.022)}
              </div>
            </div>
          </div>
              <div className="shrink-0" style={{ marginTop: -39.94 }}>
                <Email />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Antenas */}
      {[[0, 1621.125, 12.375, 11], [180.81, 1802.625, 11, 12.375], [867.62, 183.56, 12.375, 11], [0, 183.56, 12.375, 11], [700.56, 0, 11, 12.375], [867.62, 1620.44, 12.375, 11]].map(([x, y, w, h], i) => (
        <div key={i} className="absolute rounded-[2px]" style={{ left: x, top: y, width: w, height: h, background: '#9d9d9d' }} />
      ))}

      {/* Cámara (Dynamic Island) */}
      <div className="absolute overflow-clip bg-black" style={{ left: 312.8125, top: 65.3125, width: 254.375, height: 74.25, borderRadius: 68.063 }}>
        <div className="absolute rounded-full border-solid" style={{ left: 185.63, top: 19.25, width: 35.75, height: 35.75, background: '#121212', borderWidth: 1.375, borderColor: '#0e0e0e', opacity: 0.75 }}>
          <img src="/mail/g1.svg" alt="" className="absolute block max-w-none" style={{ left: 7.56 - 3.83, top: 8.84 - 3.83, width: 5.107 * 2.5, height: 15.321 * 1.5 }} />
          <img src="/mail/g2.svg" alt="" className="absolute block max-w-none -scale-y-100 rotate-180" style={{ left: 20.33 - 3.83, top: 8.84 - 3.83, width: 5.107 * 2.5, height: 15.321 * 1.5 }} />
        </div>
        <div className="absolute rounded-full" style={{ left: 12.38, top: 12.38, width: 49.5, height: 49.5, background: '#141414', opacity: 0.4 }}>
          <div className="absolute rounded-full bg-black" style={{ left: 8.66, top: 8.66, width: 32.175, height: 32.175 }}>
            <img src="/mail/g3.svg" alt="" className="absolute block max-w-none" style={{ left: 4.83 - 4.83, top: 6.44 - 4.83, width: 6.435 * 2.5, height: 19.305 * 1.5 }} />
            <img src="/mail/g4.svg" alt="" className="absolute block max-w-none -scale-y-100 rotate-180" style={{ left: 20.91 - 4.83, top: 6.44 - 4.83, width: 6.435 * 2.5, height: 19.305 * 1.5 }} />
          </div>
        </div>
      </div>
    </div>
  )
}

// Entrada del título: cada palabra sube con desenfoque, en cascada; el subtítulo aparece después.
const word = (reduced: boolean | null) => ({
  hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 22, filter: 'blur(12px)' },
  shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: reduced ? 0.3 : 0.9, ease: [0.2, 0.8, 0.2, 1] as const } },
})
const fadeUp = (reduced: boolean | null) => ({
  hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: reduced ? 0.3 : 0.9, delay: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const } },
})

export default function MailPreview() {
  const { language } = useLanguage()
  const c = COPY[language]
  const reduced = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)
  const [k, setK] = useState(0.9)

  // Escala del teléfono al ancho disponible (el diseño mide 880 px)
  useEffect(() => {
    const el = slotRef.current
    if (!el) return
    const fit = () => setK(Math.min(el.clientWidth, 800) / PHONE_W)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Progreso del scroll a lo largo de toda la pista (0 al fijarse el escenario, 1 al soltarse).
  // Se mide en vivo (no en caché) porque las secciones de arriba cambian de alto al cargar.
  const scrollYProgress = useMotionValue(0)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const track = trackRef.current
      if (!track) return
      const range = window.innerHeight * (TOTAL_VH - 1)
      scrollYProgress.set(Math.max(0, Math.min(1, -track.getBoundingClientRect().top / range)))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [scrollYProgress])
  // Mientras se lee, el scroll mueve el mail de forma continua (con pausas de lectura)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setOffset(offsetAt(v)))
  useEffect(() => setOffset(offsetAt(scrollYProgress.get())), [scrollYProgress])
  // Salida: el iPhone sube rápido, se achica un poco y se desvanece
  const exit = useTransform(scrollYProgress, [EXIT_FROM, 1], [0, 1])
  const y = useTransform(exit, [0, 0.75, 1], ['0%', '-28%', '-115%'])
  const opacity = useTransform(exit, [0, 0.75, 1], [1, 0.85, 0])
  const scale = useTransform(exit, [0, 0.75, 1], [1, 0.96, 0.87])
  const pointerEvents = useTransform(opacity, (o) => (o <= 0.01 ? 'none' : 'auto'))

  return (
    <section id="mail" className="px-gutter" aria-label={c.heading}>
      <div className="mail-intro mx-auto max-w-site text-center">
        <motion.div initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.6 }} transition={{ staggerChildren: 0.09, delayChildren: 0.1 }}>
          <h2 aria-label={c.heading} className="font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl lg:text-[48px] lg:leading-[56px] lg:tracking-[-0.96px]">
            {c.heading.split(' ').map((w, i) => (
              <motion.span key={i} aria-hidden="true" variants={word(reduced)} className="inline-block whitespace-pre">
                {w}{' '}
              </motion.span>
            ))}
          </h2>
          <motion.p variants={fadeUp(reduced)} className="mx-auto mt-5 max-w-xl font-sans text-lg text-on-dark-secondary lg:text-body">
            {c.body}
          </motion.p>
        </motion.div>
      </div>

      <div ref={trackRef} className="mail-track" style={{ height: `calc(${TOTAL_VH * 100}vh / var(--ui-zoom))` }}>
        <div className="mail-pin">
          <motion.div className="mail-glow" aria-hidden="true" style={{ opacity }} />

          <motion.div ref={slotRef} className="mail-phone-slot" style={{ y, opacity, scale, pointerEvents }}>
            <div className="mail-phone" style={{ width: PHONE_W * k, height: SLOT_H * k }} role="img" aria-label={c.heading}>
              <div style={{ width: PHONE_W, height: SLOT_H, transform: `scale(${k})`, transformOrigin: 'top left', position: 'relative' }}>
                <Phone offset={offset} />
              </div>
              <div className="mail-fade" aria-hidden="true" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
