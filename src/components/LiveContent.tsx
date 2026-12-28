import type { ReactNode } from 'react'
import type { Live } from '@/lib/use-live'

export function LiveContent<T>({ live, children }: { live: Live<T>; children: (data: T) => ReactNode }) {
  return (
    <div className="-my-2 text-xs">
      {live.data ? children(live.data) : <p>{live.failed ? 'NOAA unavailable' : 'Loading…'}</p>}
      {live.data && live.failed && <p style={{ color: 'var(--text-warning)' }}>Offline</p>}
    </div>
  )
}
