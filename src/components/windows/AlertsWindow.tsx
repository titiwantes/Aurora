import type { Activity } from '@/lib/activity'
import type { Live } from '@/lib/use-live'
import { HudWindow } from './HudWindow'
import { LiveContent } from './LiveContent'

function levelColor(level: number | null): string {
  if (!level) return 'var(--text-muted)'
  return level >= 3 ? 'var(--color-red)' : 'var(--color-amber)'
}

export function AlertsWindow({ activity }: { activity: Live<Activity> }) {
  return (
    <HudWindow title="Alerts" className="w-full sm:w-52">
      <LiveContent live={activity}>
        {({ scales }) => ([
          ['Magnetic storm', 'G', scales.geomagnetic],
          ['Radiation', 'S', scales.radiation],
          ['Radio blackout', 'R', scales.radio],
        ] as const).map(([label, letter, level]) => (
          <p key={letter} className="flex items-center gap-2">
            <span className="size-2 shrink-0" style={{ background: levelColor(level) }} />
            <span style={{ color: 'var(--text-muted)' }}>{label}</span>
            <span className="ml-auto">{level === null ? '—' : `${letter}${level}`}</span>
          </p>
        ))}
      </LiveContent>
    </HudWindow>
  )
}
