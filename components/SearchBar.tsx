"use client"
import { useEffect, useState } from 'react'
import { searchCities, GeoResult } from '@/lib/weather'
import { Loader2, MapPin, Search } from 'lucide-react'

type Props = {
  onSelect: (city: GeoResult) => void
  className?: string
}

const FEATURED: GeoResult[] = [
  { id: 101, name: 'Jakarta', country: 'Indonesia', admin1: 'DKI Jakarta', latitude: -6.2, longitude: 106.8166 },
  { id: 102, name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { id: 103, name: 'Singapore', country: 'Singapore', latitude: 1.3521, longitude: 103.8198 },
  { id: 104, name: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093 },
]

export default function SearchBar({ onSelect, className = '' }: Props) {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<GeoResult[]>([])

  useEffect(() => {
    const id = setTimeout(async () => {
      if (!q.trim()) { setResults([]); return }
      setLoading(true)
      try {
        const r = await searchCities(q)
        setResults(r)
      } finally { setLoading(false) }
    }, 350)
    return () => clearTimeout(id)
  }, [q])

  const handleSelect = (city: GeoResult) => {
    onSelect(city)
    setResults([])
    setQ(`${city.name}, ${city.country}`)
  }

  return (
    <div className={`card glass p-4 md:p-5 space-y-4 ${className}`}>
      <div className="relative">
        <input
          className="input pr-12"
          placeholder="Search city (e.g., Jakarta, Tokyo)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-700 dark:text-slate-400">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
        </div>
      </div>
      {results.length > 0 && (
        <ul className="max-h-64 overflow-y-auto no-scrollbar divide-y divide-white/5 rounded-xl border border-white/20 bg-white/70 p-1 shadow-soft dark:bg-white/10">
          {results.map((c) => (
            <li key={`${c.id}-${c.latitude}`}>
              <button
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-white/60 dark:hover:bg-white/10"
                onClick={() => handleSelect(c)}
              >
                <MapPin className="h-4 w-4 text-slate-700 dark:text-slate-400" />
                <div>
                  <span className="font-medium block leading-tight text-slate-950 dark:text-slate-50">{c.name}</span>
                  <span className="text-slate-700 dark:text-slate-300 text-xs leading-none">{[c.admin1, c.country].filter(Boolean).join(', ')}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      {results.length === 0 && !loading && (
        <div className="flex flex-wrap gap-2">
          {FEATURED.map((city) => (
            <button
              key={city.id}
              className="rounded-full border border-white/20 bg-white/40 px-4 py-2 text-sm font-medium text-slate-950 shadow-sm transition hover:translate-y-[-2px] hover:shadow-md dark:bg-white/5 dark:text-slate-100"
              onClick={() => handleSelect(city)}
            >
              {city.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
