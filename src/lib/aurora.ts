import { toXYZ } from './astro'
import { fetchNoaa } from './use-live'

export const GRID_WIDTH = 360
export const GRID_HEIGHT = 181
const MIN_LATITUDE = 30

export interface Aurora {
  grid: Uint8Array // OVATION probability, 0-100, from 0°E 90°S
  chance: number // highest probability, %
  power: number | null // GW, both hemispheres
}

export function parseOvation({ coordinates }: { coordinates: [number, number, number][] }): Uint8Array {
  if (!coordinates?.length) throw new Error('NOAA SWPC: empty OVATION grid')
  const grid = new Uint8Array(GRID_WIDTH * GRID_HEIGHT)
  for (const [lon, lat, value] of coordinates) {
    if (Math.abs(lat) >= MIN_LATITUDE) grid[(lat + 90) * GRID_WIDTH + (lon % GRID_WIDTH)] = value
  }
  return grid
}

export function parsePower(text: string): number | null {
  const last = text.trim().split('\n').filter((l) => !l.startsWith('#')).at(-1)
  const [north, south] = (last ?? '').trim().split(/\s+/).slice(2).map(Number)
  return Number.isFinite(north + south) ? north + south : null
}

export async function loadAurora(): Promise<Aurora> {
  const [ovation, power] = await Promise.all([
    fetchNoaa('json/ovation_aurora_latest.json').then((r) => r.json()),
    fetchNoaa('text/aurora-nowcast-hemi-power.txt').then((r) => r.text()).then(parsePower).catch(() => null),
  ])
  const grid = parseOvation(ovation)
  return { grid, chance: grid.reduce((a, b) => Math.max(a, b), 0), power }
}

// Random ground points, weighted by aurora probability
export function sampleFootpoints(grid: Uint8Array, count: number): Float32Array {
  const total = new Float64Array(grid.length)
  let sum = 0
  for (let i = 0; i < grid.length; i++) {
    const lat = Math.floor(i / GRID_WIDTH) - 90
    sum += grid[i] * Math.cos((lat * Math.PI) / 180)
    total[i] = sum
  }
  const out = new Float32Array(count * 3)
  if (sum <= 0) return out
  for (let n = 0; n < count; n++) {
    const target = Math.random() * sum
    let lo = 0
    let hi = total.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (total[mid] > target) hi = mid
      else lo = mid + 1
    }
    const lat = Math.floor(lo / GRID_WIDTH) - 90 + Math.random() - 0.5
    out.set(toXYZ(lat, (lo % GRID_WIDTH) + Math.random() - 0.5), n * 3)
  }
  return out
}
