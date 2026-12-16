// Datos de la propiedad de demostración que muestra el dashboard (Figma "Dashboard/Lobby").
// Alturas de barra en la escala de Figma: 138 = 100 %.

export type Tone = 'up' | 'down' | 'muted'

export type Kpi = {
  key: 'occ' | 'adr' | 'revpar' | 'revenue'
  label: string
  headerRight: string
  headerTone: Tone
  value: string
  chip: string | null
  chipTone: 'up' | 'down'
  compare: string
}

export type DashboardState = {
  benchmark: 'lastYear' | 'compSet'
  compareWith: string | null // null = "Select competitive set" en gris
  kpis: Kpi[]
  legend: [string, string]
  note?: string
  /** Etiqueta del mes (por defecto 'Dec 2026') */
  month?: string
  /** Días en rojo (viernes y sábado); por defecto WEEKEND_DAYS */
  weekend?: number[]
  /** Día resaltado en negrita; null = ninguno (mes completo) */
  today?: number | null
  current: (number | null)[] // 1 valor por día del mes (31 por defecto); null = sin dato todavía
  comparison: (number | null)[]
}

export const OVERVIEW: DashboardState = {
  benchmark: 'lastYear',
  compareWith: null,
  kpis: [
    { key: 'occ', label: 'OCCUPANCY', headerRight: '-0,6 pp', headerTone: 'down', value: '90,4 %', chip: '↗ +4,9 pts', chipTone: 'up', compare: 'vs 85,5 % in Dec 2025' },
    { key: 'adr', label: 'ADR', headerRight: '+60,20 US$', headerTone: 'up', value: '269,20 US$', chip: '↗ +29,24 US$', chipTone: 'up', compare: 'vs 239,96 US$ in Dec 2025' },
    { key: 'revpar', label: 'REVPAR', headerRight: 'MTD', headerTone: 'muted', value: '243,47 US$', chip: '↗ +38,20 US$', chipTone: 'up', compare: 'vs 205,27 US$ in Dec 2025' },
    { key: 'revenue', label: 'REVENUE', headerRight: '+44.523 US$', headerTone: 'up', value: '203.781 US$', chip: '↗ +31.970,44 US$', chipTone: 'up', compare: 'vs 171.810 US$ in Dec 2025' },
  ],
  legend: ['Dec 2026', 'Dec 2025'],
  current: [
    138, 132.48, 138, 126.96, 138, 117.3, 111.78, 102.12, 91.08, 138, 126.96, 132.48, 138, 91.08, 96.6, 96.6,
    117.3, 132.48, 132.48, 138, 138, 138, 117.3, 132.48, 111.78, 111.78, 132.48, 138, 126.96, 138, 138,
  ],
  comparison: [
    100.74, 121.44, 111.78, 138, 126.96, 126.96, 132.48, 138, 132.48, 132.48, 132.48, 132.48, 104.88, 66.24, 81.42,
    89.7, 104.88, 124.2, 138, 132.48, 138, 96.6, 100.74, 95.22, 89.7, 121.44, 138, 111.78, 121.44, 133.86, 132.48,
  ],
}

// Fechas en rojo: noches de viernes y sábado
export const WEEKEND_DAYS = new Set([4, 5, 11, 12, 18, 19, 25, 26])
export const TODAY = 10
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const CUR10 = OVERVIEW.current.slice(0, 10)
const EMPTY21: null[] = Array(21).fill(null)
const NOTE = 'Future stay dates in this month are blank until they occur.'

export const COMP_ARGENTINA: DashboardState = {
  benchmark: 'compSet',
  compareWith: 'Argentina',
  kpis: [
    { key: 'occ', label: 'OCCUPANCY', headerRight: '-1,4 pp', headerTone: 'down', value: '89,6 %', chip: '↗ +30,4 pts', chipTone: 'up', compare: 'vs 59,2 % in the rest of Argentina' },
    { key: 'adr', label: 'ADR', headerRight: '+38,47 US$', headerTone: 'up', value: '247,47 US$', chip: '↗ +147,28 US$', chipTone: 'up', compare: 'vs 100,19 US$ in the rest of Argentina' },
    { key: 'revpar', label: 'REVPAR', headerRight: 'MTD', headerTone: 'muted', value: '221,80 US$', chip: '↗ +162,47 US$', chipTone: 'up', compare: 'vs 59,33 US$ in the rest of Argentina' },
    { key: 'revenue', label: 'REVENUE', headerRight: '-99.371 US$', headerTone: 'down', value: '59.887 US$', chip: '↗ +39.807,96 US$', chipTone: 'up', compare: 'vs 20.079 US$ in the rest of Argentina' },
  ],
  legend: ['Hotel Loft Puerto Madero', 'Hotels in Argentina · 24'],
  note: NOTE,
  current: [...CUR10, ...EMPTY21],
  comparison: [80.04, 92.46, 82.8, 86.94, 96.6, 88.32, 78.66, 71.76, 57.96, 63.48, ...EMPTY21],
}

export const COMP_CABA: DashboardState = {
  ...COMP_ARGENTINA,
  compareWith: 'CABA',
  kpis: [
    { key: 'occ', label: 'OCCUPANCY', headerRight: '-1,4 pp', headerTone: 'down', value: '89,6 %', chip: '↗ +12,5 pts', chipTone: 'up', compare: 'vs 77,1 % in CABA' },
    { key: 'adr', label: 'ADR', headerRight: '+38,47 US$', headerTone: 'up', value: '247,47 US$', chip: '↗ +168,28 US$', chipTone: 'up', compare: 'vs 79,19 US$ in CABA' },
    { key: 'revpar', label: 'REVPAR', headerRight: 'MTD', headerTone: 'muted', value: '221,80 US$', chip: '↗ +160,73 US$', chipTone: 'up', compare: 'vs 61,07 US$ in CABA' },
    { key: 'revenue', label: 'REVENUE', headerRight: '', headerTone: 'muted', value: '59.887 US$', chip: null, chipTone: 'up', compare: '—' },
  ],
  legend: ['Hotel Loft Puerto Madero', 'Hotels in CABA · 5'],
  comparison: [124.2, 126.96, 126.96, 124.2, 126.96, 115.92, 110.4, 104.88, 96.6, 99.36, ...EMPTY21],
}

// Segunda propiedad (inventada) que aparece al cambiar de hotel en el paso "Elegí qué mirar".
export const SERRANO: DashboardState = {
  ...OVERVIEW,
  kpis: [
    { key: 'occ', label: 'OCCUPANCY', headerRight: '+1,8 pp', headerTone: 'up', value: '78,2 %', chip: '↗ +3,1 pts', chipTone: 'up', compare: 'vs 75,1 % in Dec 2025' },
    { key: 'adr', label: 'ADR', headerRight: '+12,40 US$', headerTone: 'up', value: '184,50 US$', chip: '↗ +9,80 US$', chipTone: 'up', compare: 'vs 174,70 US$ in Dec 2025' },
    { key: 'revpar', label: 'REVPAR', headerRight: 'MTD', headerTone: 'muted', value: '144,28 US$', chip: '↗ +13,10 US$', chipTone: 'up', compare: 'vs 131,18 US$ in Dec 2025' },
    { key: 'revenue', label: 'REVENUE', headerRight: '-6.120 US$', headerTone: 'down', value: '134.220 US$', chip: '↘ -4.870 US$', chipTone: 'down', compare: 'vs 139.090 US$ in Dec 2025' },
  ],
  current: [
    96.6, 104.88, 100.74, 91.08, 111.78, 124.2, 117.3, 99.36, 88.32, 104.88, 115.92, 120.06, 108.1, 82.8, 77.28,
    85.56, 99.36, 111.78, 119.0, 124.2, 106.7, 95.22, 89.7, 100.74, 108.1, 117.3, 113.16, 104.88, 96.6, 102.12, 110.4,
  ],
  comparison: [
    89.7, 99.36, 96.6, 88.32, 104.88, 113.16, 110.4, 96.6, 91.08, 99.36, 108.1, 111.78, 104.88, 86.94, 82.8,
    89.7, 96.6, 104.88, 110.4, 115.92, 101.0, 92.46, 86.94, 95.22, 100.74, 108.1, 106.7, 99.36, 91.08, 96.6, 104.88,
  ],
}

// Pantalla "Compará contra tu competencia": noviembre completo (30 días) contra el resto de los hoteles de Argentina.
export const COMP_NOV: DashboardState = {
  benchmark: 'compSet',
  compareWith: 'Argentina',
  month: 'Nov 2026',
  weekend: [6, 7, 13, 14, 20, 21, 27, 28],
  today: null,
  kpis: [
    { key: 'occ', label: 'OCCUPANCY', headerRight: '-1 pp', headerTone: 'down', value: '92,0 %', chip: '↗ +26,7 pts', chipTone: 'up', compare: 'vs 65,2 % in the rest of Argentina' },
    { key: 'adr', label: 'ADR', headerRight: '+8,43 US$', headerTone: 'up', value: '267,43 US$', chip: '↗ +167,12 US$', chipTone: 'up', compare: 'vs 100,31 US$ in the rest of Argentina' },
    { key: 'revpar', label: 'REVPAR', headerRight: 'MTD', headerTone: 'muted', value: '245,97 US$', chip: '↗ +187,20 US$', chipTone: 'up', compare: 'vs 58,77 US$ in the rest of Argentina' },
    { key: 'revenue', label: 'REVENUE', headerRight: '+4.210 US$', headerTone: 'up', value: '199.237 US$', chip: '↗ +136.757 US$', chipTone: 'up', compare: 'vs 62.480 US$ in the rest of Argentina' },
  ],
  legend: ['Hotel Loft Puerto Madero', 'Hotels in Argentina · 24'],
  current: [138.0, 86.47, 106.61, 122.01, 132.08, 96.54, 138.0, 122.01, 101.28, 122.01, 91.21, 117.27, 138.0, 132.08, 132.08, 138.0, 132.08, 138.0, 138.0, 138.0, 138.0, 138.0, 127.34, 127.34, 127.34, 138.0, 138.0, 138.0, 127.34, 138.0],
  comparison: [79.96, 69.89, 74.03, 82.92, 86.47, 90.62, 98.91, 90.62, 86.47, 73.44, 82.92, 85.88, 100.69, 98.32, 86.47, 88.25, 95.36, 101.87, 101.87, 100.09, 109.57, 103.06, 79.36, 88.25, 95.36, 101.87, 97.13, 92.99, 63.97, 77.59],
}

// Paso "Conjuntos listos para usar": al elegir noviembre el dashboard pasa a Nov 2026 contra Nov 2025 (mes completo, 30 días).
export const NOV_LAST_YEAR: DashboardState = {
  benchmark: 'lastYear',
  compareWith: null,
  month: 'Nov 2026',
  weekend: [6, 7, 13, 14, 20, 21, 27, 28],
  today: null,
  kpis: [
    { key: 'occ', label: 'OCCUPANCY', headerRight: '-1 pp', headerTone: 'down', value: '92,0 %', chip: '↘ -3,6 pts', chipTone: 'down', compare: 'vs 95,6 % in Nov 2025' },
    { key: 'adr', label: 'ADR', headerRight: '+8,43 US$', headerTone: 'up', value: '267,43 US$', chip: '↗ +2,86 US$', chipTone: 'up', compare: 'vs 264,57 US$ in Nov 2025' },
    { key: 'revpar', label: 'REVPAR', headerRight: 'MTD', headerTone: 'muted', value: '245,97 US$', chip: '↘ -6,84 US$', chipTone: 'down', compare: 'vs 252,81 US$ in Nov 2025' },
    { key: 'revenue', label: 'REVENUE', headerRight: '+4.210 US$', headerTone: 'up', value: '199.237 US$', chip: '↘ -5.539,30 US$', chipTone: 'down', compare: 'vs 204.776 US$ in Nov 2025' },
  ],
  legend: ['Nov 2026', 'Nov 2025'],
  current: [138.0, 86.47, 106.61, 122.01, 132.67, 96.54, 138.0, 122.01, 101.28, 122.01, 91.8, 116.68, 138.0, 132.67, 132.67, 138.0, 132.67, 138.0, 138.0, 138.0, 138.0, 138.0, 127.34, 127.34, 127.34, 138.0, 138.0, 138.0, 127.34, 138.0],
  comparison: [132.67, 106.61, 122.01, 122.01, 138.0, 138.0, 138.0, 138.0, 127.34, 127.34, 132.67, 138.0, 132.67, 138.0, 138.0, 138.0, 138.0, 138.0, 132.67, 138.0, 138.0, 138.0, 127.34, 138.0, 132.67, 122.01, 138.0, 132.67, 127.34, 101.28],
}
