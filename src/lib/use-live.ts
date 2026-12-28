import { useEffect, useState } from 'react'

const NOAA = 'https://services.swpc.noaa.gov/'

export interface Live<T> {
  data: T | null
  failed: boolean
}

export async function fetchNoaa(path: string): Promise<Response> {
  const res = await fetch(NOAA + path, { signal: AbortSignal.timeout(20e3) })
  if (!res.ok) throw new Error(`NOAA SWPC: ${res.status} ${path}`)
  return res
}

export function useLive<T>(load: () => Promise<T>, interval: number): Live<T> {
  const [state, setState] = useState<Live<T>>({ data: null, failed: false })
  useEffect(() => {
    let alive = true
    const run = () => load().then(
      (data) => { if (alive) setState({ data, failed: false }) },
      (e) => {
        console.warn(e)
        if (alive) setState((s) => ({ ...s, failed: true }))
      },
    )
    run()
    const id = setInterval(run, interval)
    return () => { alive = false; clearInterval(id) }
  }, [load, interval])
  return state
}
