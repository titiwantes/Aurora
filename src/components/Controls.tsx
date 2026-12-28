import { Button } from '@/components/ui/button/button'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch/switch'
import { altitudeKm, DEFAULT_DISTANCE, DEFAULT_SPEED, MAX_DISTANCE, MAX_SPEED, MIN_DISTANCE } from '@/lib/view'
import { HudWindow } from './HudWindow'

const km = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const deg = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const DISTANCES = [
  { label: 'Proche', value: 1.6 },
  { label: 'Défaut', value: DEFAULT_DISTANCE },
  { label: 'Loin', value: 6 },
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
  speed: number
  onSpeed: (speed: number) => void
  rotating: boolean
  onRotating: (rotating: boolean) => void
}

export function Controls({ distance, onDistance, speed, onSpeed, rotating, onRotating }: Props) {
  const altitude = `${km.format(altitudeKm(distance))}`
  const direction = !rotating || speed === 0 ? 'arrêt' : speed > 0 ? "vers l'est" : "vers l'ouest"
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 sm:left-auto lg:p-5">
      <HudWindow title="Distance">
        <Readout value={altitude} unit="km" note="altitude" />
        <Slider aria-label="Distance" aria-valuetext={`${altitude} km`} min={MIN_DISTANCE} max={MAX_DISTANCE} step={0.01}
          value={[distance]} onValueChange={([v]) => onDistance(v)} />
        <div className="mt-4 grid grid-cols-3 gap-2">
          {DISTANCES.map((d) => (
            <Button key={d.label} size="SM" className="px-1" onClick={() => onDistance(d.value)}>{d.label}</Button>
          ))}
        </div>
      </HudWindow>
      <HudWindow title="Rotation">
        <Readout value={deg.format(speed)} unit="°/s" note={direction} />
        <Slider aria-label="Vitesse de rotation" aria-valuetext={`${deg.format(speed)} degrés par seconde`}
          min={-MAX_SPEED} max={MAX_SPEED} step={0.1} value={[speed]} onValueChange={([v]) => onSpeed(v)} />
        <div className="mt-4 flex items-center justify-between">
          <Switch id="rotation-auto" label="Rotation auto" checked={rotating} onCheckedChange={onRotating} />
          <Button size="SM" onClick={() => onSpeed(DEFAULT_SPEED)}>Défaut</Button>
        </div>
      </HudWindow>
    </div>
  )
}
