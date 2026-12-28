import type { SolarWind } from '@/lib/solar-wind'
import { HudWindow } from './HudWindow'

const int = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const dec = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function SolarWindWindow({ wind, failed }: { wind: SolarWind | null; failed: boolean }) {
  return (
    <div className="pointer-events-none absolute top-12 right-0 p-4 lg:p-5">
      <HudWindow title="Solar wind" defaultOpen className="w-44 sm:w-52">
        <div className="-my-2 text-xs">
          {wind ? (
            <>
              <p>{int.format(wind.speed)} km/s</p>
              <p style={{ color: 'var(--text-muted)' }}>{dec.format(wind.density)} p/cm³ · <span className="whitespace-nowrap">Bz {dec.format(wind.bz)} nT</span></p>
            </>
          ) : <p>{failed ? 'NOAA unavailable' : 'Loading…'}</p>}
          {wind && failed && <p style={{ color: 'var(--text-warning)' }}>Offline</p>}
        </div>
      </HudWindow>
    </div>
  )
}
