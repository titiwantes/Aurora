import { useState } from 'react'
import { Controls } from '@/components/Controls'
import { CountryWindow } from '@/components/CountryWindow'
import Globe from '@/components/Globe'
import {useNow} from '@/lib/use-now'
import { DEFAULT_DISTANCE, DEFAULT_SPEED } from '@/lib/view'

export default function App() {
  const now = useNow()
  const [distance, setDistance] = useState(DEFAULT_DISTANCE)
  const [speed, setSpeed] = useState(DEFAULT_SPEED)
  const [rotating, setRotating] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [country, setCountry] = useState<string | null>(null)
  return (
    <main className="relative h-dvh overflow-hidden">
      <Globe now={now} distance={distance} onDistance={setDistance} speed={rotating ? speed : 0}
        country={country} onCountry={setCountry} />
      <h1 className="pointer-events-none absolute top-0 left-0 p-4 text-xl lg:p-5"
        style={{ color: 'var(--color-green)', textShadow: 'var(--text-glow-green)' }}>AURORA</h1>
      <CountryWindow id={country} />
      <Controls distance={distance} onDistance={setDistance} speed={speed} onSpeed={setSpeed}
        rotating={rotating} onRotating={setRotating} />
    </main>
  )
}
