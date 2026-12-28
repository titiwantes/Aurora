import type { SolarWind } from '@/lib/solar-wind'
import type { Live } from '@/lib/use-live'
import { HudWindow } from './HudWindow'
import { LiveContent } from './LiveContent'
import { Sparkline } from './Sparkline'

const nT = (value: number) => `${value.toFixed(1)} nT`

export function MagneticWindow({ wind }: { wind: Live<SolarWind> }) {
  return (
    <HudWindow title="Magnetic field" className="w-44 sm:w-52">
      <LiveContent live={wind}>
        {({ bz, bt, history }) => (
          <>
            <p>Bz {nT(bz)} <span style={{ color: 'var(--text-muted)' }}>{bz < 0 ? 'south' : 'north'}</span></p>
            {bt !== null && <p style={{ color: 'var(--text-muted)' }}>Total {nT(bt)}</p>}
            <Sparkline label="Bz" signed format={nT} points={history.map((h) => ({ time: h.time, value: h.bz }))} />
          </>
        )}
      </LiveContent>
    </HudWindow>
  )
}
