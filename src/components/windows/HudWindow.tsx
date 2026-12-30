import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button/button'
import { Panel, PanelContent, PanelHeader, PanelTitle } from '@/components/ui/panel/panel'

const MARGIN = 8

interface Props {
  title: string
  children: ReactNode
  hidden?: boolean
  defaultOpen?: boolean
  className?: string
}

export function HudWindow({ title, children, hidden = false, defaultOpen, className = 'w-full sm:w-72' }: Props) {
  // Collapsed on small screens
  const [open, setOpen] = useState(() => defaultOpen ?? matchMedia('(min-width: 640px)').matches)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const root = useRef<HTMLElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)

  // Keeps the window on screen
  const moveBy = (dx: number, dy: number) => {
    const r = root.current?.getBoundingClientRect()
    if (!r?.width) return
    const cx = Math.max(MARGIN - r.left, Math.min(dx, innerWidth - MARGIN - r.right))
    const cy = Math.max(MARGIN - r.top, Math.min(dy, innerHeight - MARGIN - r.bottom))
    if (cx || cy) setPos((p) => ({ x: p.x + cx, y: p.y + cy }))
  }

  useEffect(() => {
    const keepVisible = () => moveBy(0, 0)
    keepVisible()
    addEventListener('resize', keepVisible)
    return () => removeEventListener('resize', keepVisible)
  }, [open, hidden, title])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return
    const r = root.current!.getBoundingClientRect()
    drag.current = { x: e.clientX - r.left, y: e.clientY - r.top }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const r = root.current!.getBoundingClientRect()
    moveBy(e.clientX - drag.current.x - r.left, e.clientY - drag.current.y - r.top)
  }
  const endDrag = () => { drag.current = null }

  return (
    <section ref={root} hidden={hidden} aria-label={title} className={`pointer-events-auto ${className}`}
      style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
      <Panel className="scanlines">
        <PanelHeader className="cursor-grab touch-none select-none active:cursor-grabbing"
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={endDrag} onPointerCancel={endDrag}>
          <PanelTitle className="flex-1" style={{ color: 'var(--text-primary)', textShadow: 'var(--text-glow-green)' }}>{title}</PanelTitle>
          <Button variant="GHOST" size="SM" className="px-1.5" aria-expanded={open}
            aria-label={open ? `Collapse ${title}` : `Expand ${title}`} onClick={() => setOpen(!open)}>
            {open ? <Minus size={14} /> : <Plus size={14} />}
          </Button>
        </PanelHeader>
        {open && <PanelContent>{children}</PanelContent>}
      </Panel>
    </section>
  )
}
