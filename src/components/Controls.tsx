import { Button } from '@/components/ui/button/button'
import { Slider } from '@/components/ui/slider'
import { altitudeKm, DEFAULT_DISTANCE, MAX_DISTANCE, MIN_DISTANCE } from '@/lib/view'
import { HudWindow } from './HudWindow'

const km = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

const DISTANCES = [
  { label: 'Close', value: 1.6 },
  { label: 'Default', value: DEFAULT_DISTANCE },
]

function Readout({ value, unit, note }: { value: string; unit: string; note: string }) {
  return (
    <div className="mb-3 flex items-baseline gap-2">
      <output className="text-2xl leading-none font-semibold tabular-nums"
        style={{ color: 'var(--color-green)', textShadow: 'var(--text-glow-green)' }}>{value}</output>
      <span className="text-xs">{unit}</span>
      <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>{note}</span>
    </div>
  )
}

interface Props {
  distance: number
  onDistance: (distance: number) => void
  onShield: () => void
}

export function Controls({ distance, onDistance, onShield }: Props) {
  const altitude = km.format(altitudeKm(distance))
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 sm:left-auto lg:p-5">
      <HudWindow title="Distance">
        <Readout value={altitude} unit="km" note="altitude" />
        <Slider aria-label="Distance" aria-valuetext={`${altitude} km`} min={Math.log(MIN_DISTANCE)} max={Math.log(MAX_DISTANCE)}
          step={0.01} value={[Math.log(distance)]} onValueChange={([v]) => onDistance(Math.exp(v))} />
        <div className="mt-4 grid grid-cols-3 gap-2">
          {DISTANCES.map((d) => (
            <Button key={d.label} size="SM" className="px-1" onClick={() => onDistance(d.value)}>{d.label}</Button>
          ))}
          <Button size="SM" className="px-1" onClick={onShield}>Shield</Button>
        </div>
      </HudWindow>
    </div>
  )
}
