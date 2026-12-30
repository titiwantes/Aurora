import { useEffect, useState } from 'react'
import { findCountry } from '@/lib/countries'
import { HudWindow } from './HudWindow'

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 })

export function CountryWindow({ id }: { id: string | null }) {
  
  const [last, setLast] = useState(id)
  useEffect(() => { if (id) setLast(id) }, [id])
  const shown = id ?? last
  if (!shown) return null

  const { name, capital, population } = findCountry(shown)
  return (
    <div className="pointer-events-none absolute top-12 left-0 p-4 lg:p-5">
      <HudWindow title={name} hidden={!id} defaultOpen className="w-44 sm:w-52">
        <div className="-my-2 text-xs">
          {capital && <p>{capital}</p>}
          {population && <p style={{ color: 'var(--text-muted)' }}>{compact.format(population)} people</p>}
          {!capital && !population && <p style={{ color: 'var(--text-muted)' }}>No data</p>}
        </div>
      </HudWindow>
    </div>
  )
}
