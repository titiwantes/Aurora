import Globe from '@/components/Globe'
import {useNow} from '@/lib/use-now'

export default function App() {
  const now = useNow()
  return (
    <main className="relative h-dvh overflow-hidden">
      <Globe now={now} />
      <h1 className="pointer-events-none absolute top-0 left-0 p-4 text-xl lg:p-5"
        style={{ color: 'var(--color-green)', textShadow: 'var(--text-glow-green)' }}>AURORA</h1>
    </main>
  )
}