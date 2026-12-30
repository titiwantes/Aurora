import { fetchNoaa } from './use-live'

interface Sample {
  time: number // arrival at Earth
  speed: number
  bz: number
}

export interface SolarWind {
  speed: number // km/s
  density: number // protons/cm³
  bz: number // nT, negative = southward
  bt: number | null
  history: Sample[]
}

export function parseSolarWind([header, ...rows]: unknown[][], now: number): SolarWind | null {
  const col = (name: string) => header.indexOf(name)
  const [speed, density, bz, bt, arrival] = ['speed', 'density', 'bz', 'bt', 'propagated_time_tag'].map(col)
  let best: SolarWind | null = null
  let bestGap = Infinity
  const history: Sample[] = []
  for (const row of rows) {
    const values = [row[speed], row[density], row[bz]]
    if (values.some((v) => v == null || !Number.isFinite(Number(v)))) continue
    const [s, d, b] = values.map(Number)
    const time = Date.parse(String(row[arrival]))
    if (Number.isNaN(time)) continue
    history.push({ time, speed: s, bz: b })
    const gap = Math.abs(time - now)
    if (gap < bestGap) {
      bestGap = gap
      best = { speed: s, density: d, bz: b, bt: row[bt] == null ? null : Number(row[bt]), history }
    }
  }
  history.sort((a, b) => a.time - b.time)
  return best
}

type Flow = Pick<SolarWind, 'speed' | 'density' | 'bz'>

// Dynamic pressure in nPa
export function pressure({ speed, density }: Pick<Flow, 'speed' | 'density'>): number {
  return 1.6726e-6 * density * speed ** 2
}

// Magnetopause nose distance in Earth radii (Shue et al. 1998)
export function standoff(wind: Flow): number {
  return (10.22 + 1.29 * Math.tanh(0.184 * (wind.bz + 8.14))) * Math.max(0.05, pressure(wind)) ** (-1 / 6.6)
}

export function drawnNose(wind: Flow): number {
  return 1 + standoff(wind) * 0.09
}

export async function loadSolarWind(): Promise<SolarWind> {
  const res = await fetchNoaa('products/geospace/propagated-solar-wind-1-hour.json')
  const wind = parseSolarWind(await res.json(), Date.now())
  if (!wind) throw new Error('NOAA SWPC: no valid sample')
  return wind
}
