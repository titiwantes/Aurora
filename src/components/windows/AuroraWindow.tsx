import type { Aurora } from '@/lib/aurora'
import type { Live } from '@/lib/use-live'
import { AURORA_COLOR, AURORA_TOP_COLOR, PARTICLE_COLOR } from '@/lib/view'
import { HudWindow } from './HudWindow'
import { LiveContent } from './LiveContent'

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <p className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
      <span className="size-2" style={{ background: color }} />{label}
    </p>
  )
}

export function AuroraWindow({ aurora }: { aurora: Live<Aurora> }) {
  return (
    <HudWindow title="Aurora" className="w-44 sm:w-52">
      <LiveContent live={aurora}>
        {({ chance, power }) => (
          <>
            <p>Up to {chance}% · {power ?? '—'} GW</p>
            <Legend color={`linear-gradient(135deg, ${AURORA_COLOR} 60%, ${AURORA_TOP_COLOR} 60%)`} label="Likely aurora" />
            <Legend color={PARTICLE_COLOR} label="Incoming particles" />
          </>
        )}
      </LiveContent>
    </HudWindow>
  )
}
