import type { SolarWind } from '@/lib/solar-wind'
import type { Live } from '@/lib/use-live'
import { HudWindow } from './HudWindow'
import { LiveContent } from './LiveContent'
import { Sparkline } from './Sparkline'

const int = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const dec = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function SolarWindWindow({ wind }: { wind: Live<SolarWind> }) {
  return (
    <HudWindow title="Solar wind" className="w-44 sm:w-52">
      <LiveContent live={wind}>
        {({ speed, density, history }) => (
          <>
            <p>{int.format(speed)} km/s</p>
            <p style={{ color: 'var(--text-muted)' }}>{dec.format(density)} p/cm³</p>
            <Sparkline label="Speed" format={(v) => `${int.format(v)} km/s`} points={history.map((h) => ({ time: h.time, value: h.speed }))} />
          </>
        )}
      </LiveContent>
    </HudWindow>
  )
}
