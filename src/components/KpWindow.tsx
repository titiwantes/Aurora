import { useState } from 'react'
import type { Activity } from '@/lib/activity'
import type { Live } from '@/lib/use-live'
import { HudWindow } from './HudWindow'
import { LiveContent } from './LiveContent'

const MAX_KP = 9
const STORM_KP = 5
const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

function KpBars({ history }: { history: Activity['history'] }) {
  const [hover, setHover] = useState<number | null>(null)
  const active = hover === null ? null : history[hover]
  return (
    <figure className="m-0 mt-1">
      <div className="flex h-7 gap-0.5" role="img" onPointerLeave={() => setHover(null)}
        aria-label={`Kp over the last 24 hours: ${history.map((h) => h.value.toFixed(1)).join(', ')}`}>
        {history.map((h, i) => (
          <div key={h.time} className="flex flex-1 items-end" onPointerEnter={() => setHover(i)}>
            <div className="w-full" style={{
              height: `${Math.max(4, (h.value / MAX_KP) * 100)}%`,
              background: h.value >= STORM_KP ? 'var(--color-amber)' : 'var(--color-green)',
              opacity: hover === null || hover === i ? 1 : 0.5,
            }} />
          </div>
        ))}
      </div>
      <figcaption className="flex justify-between text-[0.6rem]" style={{ color: 'var(--text-muted)' }}>
        {active ? <><span>{clock.format(active.time)}</span><span>Kp {active.value.toFixed(1)}</span></> : <span>Last 24 h</span>}
      </figcaption>
    </figure>
  )
}

export function KpWindow({ activity }: { activity: Live<Activity> }) {
  return (
    <HudWindow title="Kp index" className="w-full sm:w-52">
      <LiveContent live={activity}>
        {({ kp, history }) => (
          <>
            <p>{kp?.toFixed(1) ?? '—'} <span style={{ color: 'var(--text-muted)' }}>/ {MAX_KP} {kp !== null && (kp >= STORM_KP ? 'storm' : kp >= 4 ? 'active' : 'quiet')}</span></p>
            <KpBars history={history} />
          </>
        )}
      </LiveContent>
    </HudWindow>
  )
}
