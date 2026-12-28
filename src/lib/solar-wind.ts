import { useEffect, useState } from 'react'

const URL = 'https://services.swpc.noaa.gov/products/geospace/propagated-solar-wind-1-hour.json'
const REFRESH = 60e3

export interface SolarWind {
  speed: number // km/s
  density: number // protons/cm³
  bz: number // nT, negative = southward
}

export function parseSolarWind([header, ...rows]: unknown[][], now: number): SolarWind | null {
  const col = (name: string) => header.indexOf(name)
  const [speed, density, bz, arrival] = ['speed', 'density', 'bz', 'propagated_time_tag'].map(col)
  let best: SolarWind | null = null
  let bestGap = Infinity
  for (const row of rows) {
    const values = [row[speed], row[density], row[bz]]
    if (values.some((v) => v == null || !Number.isFinite(Number(v)))) continue
    const gap = Math.abs(Date.parse(String(row[arrival])) - now)
    if (gap < bestGap) {
      bestGap = gap
      const [s, d, b] = values.map(Number)
      best = { speed: s, density: d, bz: b }
    }
  }
  return best
}

// Magnetopause nose distance in Earth radii (Shue et al. 1998)
export function standoff({ speed, density, bz }: SolarWind): number {
  const pressure = Math.max(0.05, 1.6726e-6 * density * speed ** 2)
  return (10.22 + 1.29 * Math.tanh(0.184 * (bz + 8.14))) * pressure ** (-1 / 6.6)
}

export function useSolarWind(): { wind: SolarWind | null; failed: boolean } {
  const [state, setState] = useState<{ wind: SolarWind | null; failed: boolean }>({ wind: null, failed: false })
  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const res = await fetch(URL, { signal: AbortSignal.timeout(20e3) })
        if (!res.ok) throw new Error(`NOAA SWPC: ${res.status}`)
        const wind = parseSolarWind(await res.json(), Date.now())
        if (!wind) throw new Error('NOAA SWPC: no valid sample')
        if (alive) setState({ wind, failed: false })
      } catch (e) {
        console.warn(e)
        if (alive) setState((s) => ({ ...s, failed: true }))
      }
    }
    load()
    const id = setInterval(load, REFRESH)
    return () => { alive = false; clearInterval(id) }
  }, [])
  return state
}
