import { fetchNoaa } from './use-live'

export interface Activity {
  kp: number | null
  history: { time: number; value: number }[] // 3-hour Kp, last 24 h
  scales: { geomagnetic: number | null; radiation: number | null; radio: number | null }
}

type KpRow = { time_tag: string; Kp: number }
type Scales = Record<string, Record<'G' | 'S' | 'R', { Scale: string | null }>>

const toLevel = (scale: string | null | undefined) => (scale == null ? null : Number(scale))

export async function loadActivity(): Promise<Activity> {
  const json = (path: string) => fetchNoaa(path).then((r) => r.json())
  const [minutes, rows, scales] = await Promise.all([
    json('json/planetary_k_index_1m.json').catch(() => null) as Promise<{ estimated_kp: number }[] | null>,
    json('products/noaa-planetary-k-index.json') as Promise<KpRow[]>,
    json('products/noaa-scales.json') as Promise<Scales>,
  ])
  const now = scales['0']
  return {
    kp: minutes?.at(-1)?.estimated_kp ?? rows.at(-1)?.Kp ?? null,
    history: rows.slice(-8).map((r) => ({ time: Date.parse(`${r.time_tag}Z`), value: r.Kp })),
    scales: { geomagnetic: toLevel(now?.G.Scale), radiation: toLevel(now?.S.Scale), radio: toLevel(now?.R.Scale) },
  }
}
