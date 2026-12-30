import { useId, useState, type PointerEvent } from 'react'

const WIDTH = 100
const HEIGHT = 28
const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

interface Props {
  label: string
  points: { time: number; value: number }[]
  format: (value: number) => string
  signed?: boolean
}

export function Sparkline({ label, points, format, signed = false }: Props) {
  const id = useId()
  const [hover, setHover] = useState<number | null>(null)
  if (points.length < 2) return null

  const values = points.map((p) => p.value)
  const peak = Math.max(5, ...values.map(Math.abs))
  const middle = (Math.min(...values) + Math.max(...values)) / 2
  const half = Math.max(20, (Math.max(...values) - Math.min(...values)) / 2)
  const [low, high] = signed ? [-peak, peak] : [middle - half, middle + half]
  const start = points[0].time
  const end = points[points.length - 1].time
  const x = (time: number) => ((time - start) / (end - start)) * WIDTH
  const y = (value: number) => HEIGHT - 2 - ((value - low) / (high - low)) * (HEIGHT - 4)
  const now = Date.now()
  const active = hover === null ? null : points[Math.min(hover, points.length - 1)]

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const time = start + ((e.clientX - r.left) / r.width) * (end - start)
    setHover(points.reduce((best, p, i) => (Math.abs(p.time - time) < Math.abs(points[best].time - time) ? i : best), 0))
  }

  return (
    <figure className="m-0 mt-1">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="block h-7 w-full"
        role="img" aria-label={`${label}, from ${format(values[0])} to ${format(values[values.length - 1])}`}
        onPointerMove={onPointerMove} onPointerLeave={() => setHover(null)}>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2={HEIGHT}>
          <stop offset="0.5" stopColor="#1f9e93" /><stop offset="0.5" stopColor="#d9730d" />
        </linearGradient>
        {signed && <line x1="0" x2={WIDTH} y1={y(0)} y2={y(0)} stroke="var(--border)" vectorEffect="non-scaling-stroke" />}
        {now > start && now < end && (
          <line x1={x(now)} x2={x(now)} y1="0" y2={HEIGHT} stroke="var(--text-muted)" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
        )}
        <polyline points={points.map((p) => `${x(p.time)},${y(p.value)}`).join(' ')} fill="none"
          stroke={signed ? `url(#${id})` : 'var(--color-green)'} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        {active && <line x1={x(active.time)} x2={x(active.time)} y1="0" y2={HEIGHT} stroke="var(--text-secondary)" vectorEffect="non-scaling-stroke" />}
      </svg>
      <figcaption className="flex justify-between text-[0.6rem]" style={{ color: 'var(--text-muted)' }}>
        {active
          ? <><span>{clock.format(active.time)}</span><span>{format(active.value)}</span></>
          : <><span>{clock.format(start)}</span><span>{clock.format(end)}</span></>}
      </figcaption>
    </figure>
  )
}
