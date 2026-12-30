import { pressure, standoff, type SolarWind } from '@/lib/solar-wind'
import type { Live } from '@/lib/use-live'
import { EARTH_RADIUS_KM } from '@/lib/view'
import { HudWindow } from './HudWindow'
import { LiveContent } from './LiveContent'

const km = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 })

export function ShieldWindow({ wind }: { wind: Live<SolarWind> }) {
  return (
    <HudWindow title="Shield" className="w-full sm:w-52">
      <LiveContent live={wind}>
        {(w) => (
          <>
            <p>{km.format(standoff(w) * EARTH_RADIUS_KM)} km</p>
            <p style={{ color: 'var(--text-muted)' }}>{standoff(w).toFixed(1)} Earth radii</p>
            <p style={{ color: 'var(--text-muted)' }}>Pressure {pressure(w).toFixed(1)} nPa</p>
          </>
        )}
      </LiveContent>
    </HudWindow>
  )
}
