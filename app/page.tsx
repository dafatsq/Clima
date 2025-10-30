"use client"
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { format } from 'date-fns'
import { GeoResult, WeatherBundle, describe, fetchWeather } from '@/lib/weather'
import SearchBar from '@/components/SearchBar'
import WeatherIcon from '@/components/WeatherIcon'
import MiniBarChart from '@/components/MiniBarChart'
import RadialGauge from '@/components/RadialGauge'
import WindRose from '@/components/WindRose'
import TemperatureComparisonChart from '@/components/TemperatureComparisonChart'
import HumidityTrendChart from '@/components/HumidityTrendChart'
import TemperatureTrendChart from '@/components/TemperatureTrendChart'
import {
  Cloud,
  Droplets,
  Eye,
  Gauge,
  Loader2,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  ThermometerSun,
  Umbrella,
  Wind,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTheme } from '@/components/theme-provider'

export default function Page() {
  const [city, setCity] = useState<GeoResult | null>(null)
  const [data, setData] = useState<WeatherBundle | null>(null)
  const [loading, setLoading] = useState(false)
  const { theme, toggle, mounted } = useTheme()

  useEffect(() => {
    const jkt = { id: 0, name: 'Jakarta', country: 'Indonesia', admin1: 'DKI Jakarta', latitude: -6.2, longitude: 106.8166 }
    setCity(jkt)
  }, [])

  useEffect(() => {
    if (!city) return
    setLoading(true)
    fetchWeather(city.latitude, city.longitude, city.timezone)
      .then(setData)
      .finally(() => setLoading(false))
  }, [city?.latitude, city?.longitude])

  const currentIdx = useMemo(() => {
    if (!data?.hourly.time?.length) return 0
    const idx = data.hourly.time.findIndex((t) => new Date(t).getTime() >= Date.now())
    return idx >= 0 ? idx : 0
  }, [data?.hourly.time])

  const highlights = useMemo<HighlightItem[]>(() => {
    if (!data) return []
    const idx = currentIdx
    const humidity = Math.round(data.current.humidity)
    const feels = Math.round(data.current.apparent ?? data.current.temperature)
    const cloud = Math.round(data.hourly.cloudCover?.[idx] ?? 0)
    const uv = data.hourly.uvIndex?.[idx]
    const pressure = data.hourly.pressure?.[idx]
    const visibility = data.hourly.visibility?.[idx]
    const visibilityKm = visibility != null ? visibility / 1000 : null
    const gust = data.hourly.windGust?.[idx]
    const rainProb = data.hourly.precipitationProb?.[idx]
    return [
      { label: 'Feels like', value: `${feels}°C`, hint: 'Perceived temperature', icon: ThermometerSun },
      { label: 'Humidity', value: `${humidity}%`, hint: 'Relative humidity', icon: Droplets },
      { label: 'Cloud cover', value: `${cloud}%`, hint: 'Sky coverage', icon: Cloud },
      { label: 'UV index', value: uv != null ? uv.toFixed(1) : '—', hint: "Current UV exposure", icon: Sun },
      { label: 'Pressure', value: pressure != null ? `${Math.round(pressure)} hPa` : '—', hint: 'Sea-level pressure', icon: Gauge },
      { label: 'Visibility', value: visibilityKm != null ? `${visibilityKm.toFixed(1)} km` : '—', hint: 'Horizontal visibility', icon: Eye },
      { label: 'Wind gust', value: gust != null ? `${Math.round(gust)} m/s` : `${Math.round(data.current.windSpeed)} m/s`, hint: 'Strongest gusts', icon: Wind },
      { label: 'Rain chance', value: rainProb != null ? `${rainProb}%` : '—', hint: 'Probability in next hour', icon: Umbrella },
    ]
  }, [data, currentIdx])

  const hourlySlices = useMemo(() => {
    if (!data) return []
    return data.hourly.time.slice(0, 12).map((t, i) => ({
      time: t,
      temp: Math.round(data.hourly.temperature[i]),
      feel: Math.round(data.hourly.apparent?.[i] ?? data.hourly.temperature[i]),
      code: data.hourly.weatherCode[i],
      precip: data.hourly.precipitationProb?.[i],
      uv: data.hourly.uvIndex?.[i],
      rain: data.hourly.rain?.[i],
      wind: data.hourly.windSpeed?.[i],
      gust: data.hourly.windGust?.[i],
      direction: data.hourly.windDirection?.[i],
      humidity: data.hourly.humidity?.[i],
    }))
  }, [data])

  const header = (
    <header className="card glass gradient-primary relative overflow-hidden p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
      <div className="relative z-10">
  <h1 className="text-3xl md:text-4xl font-semibold text-slate-950 dark:text-slate-50">
    Clima<span className="text-[#38bdf8]">9</span>
  </h1>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-900 dark:text-slate-300">Forecast</p>
      </div>
      <button aria-label="Toggle theme" className="btn-primary self-start sm:self-auto relative z-10" onClick={toggle}>
        {mounted && theme === 'dark' ? <Sun /> : <Moon />}
      </button>
    </header>
  )

  return (
    <main className="min-h-screen p-5 md:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {header}

        <SearchBar className="shadow-soft" onSelect={setCity} />

        {loading && (
          <div className="glass card flex items-center gap-3 px-4 py-3 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Updating forecast…
          </div>
        )}

        {city && data && (
          <>
            <TemperatureSummaryCard city={city} data={data} currentIdx={currentIdx} slices={hourlySlices} />

            <VisualInsights slices={hourlySlices} data={data} currentIdx={currentIdx} />
            <div className="space-y-8">
              <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <div className="space-y-6">
                <div className="card glass p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-medium text-slate-950 dark:text-slate-50">Hourly outlook</h3>
                    <span className="text-xs text-slate-700 dark:text-slate-400">Next 12 hours</span>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {hourlySlices.map((h) => (
                      <div key={h.time} className="rounded-2xl border border-white/15 bg-white/60 px-4 py-4 text-sm shadow-sm transition hover:shadow-md dark:bg-white/10">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs uppercase text-slate-700 dark:text-slate-400">{format(new Date(h.time), 'EEE')}</div>
                            <div className="text-lg font-semibold text-slate-950 dark:text-slate-50">{format(new Date(h.time), 'HH:mm')}</div>
                          </div>
                          <WeatherIcon code={h.code} className="h-6 w-6" />
                        </div>
                        <div className="mt-3 flex items-end justify-between">
                          <div>
                            <div className="text-2xl font-semibold text-slate-950 dark:text-slate-50">{h.temp}°</div>
                            <div className="text-xs text-slate-700 dark:text-slate-400">Feels {h.feel}°</div>
                          </div>
                          <div className="text-right text-xs text-slate-800 dark:text-slate-300 space-y-1">
                            {h.precip != null && <div>Rain {h.precip}%</div>}
                            {h.uv != null && <div>UV {h.uv.toFixed(1)}</div>}
                          </div>
                        </div>
                        {h.precip != null && (
                          <div className="mt-3 h-1 rounded-full bg-white/30 dark:bg-white/5 overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${Math.max(8, h.precip)}%` }} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card glass p-6">
                  <h3 className="font-medium text-slate-950 dark:text-slate-50">Highlights</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {highlights.map((item) => (
                      <HighlightCard key={item.label} item={item} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="card glass p-6">
                  <h3 className="font-medium text-slate-950 dark:text-slate-50">7-day forecast</h3>
                  <ul className="mt-4 divide-y divide-white/10 border border-white/10 rounded-2xl overflow-hidden">
                    {data.daily.time.slice(0, 7).map((d, i) => (
                      <li key={d} className="flex items-center justify-between gap-4 bg-white/40 px-4 py-3 text-sm transition hover:bg-white/60 dark:bg-white/10 dark:hover:bg-white/20">
                        <div className="flex items-center gap-3">
                          <WeatherIcon code={data.daily.weatherCode[i]} className="h-6 w-6" />
                          <span className="font-medium text-slate-950 dark:text-slate-50">{format(new Date(d), 'EEE, MMM d')}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs sm:text-sm">
                          <span className="text-slate-800 dark:text-slate-300 hidden sm:inline">{describe(data.daily.weatherCode[i]).label}</span>
                          <span className="font-medium text-slate-950 dark:text-slate-50">{Math.round(data.daily.tMax[i])}° / {Math.round(data.daily.tMin[i])}°</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card glass p-6 space-y-4">
                  <h3 className="font-medium text-slate-950 dark:text-slate-50">Astronomy</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <InfoRow icon={Sunrise} label="Sunrise" value={formatTime(data.daily.sunrise?.[0])} />
                    <InfoRow icon={Sunset} label="Sunset" value={formatTime(data.daily.sunset?.[0])} />
                    <InfoRow icon={Sun} label="UV max" value={data.daily.uvIndexMax?.[0] != null ? data.daily.uvIndexMax[0].toFixed(1) : '—'} />
                    <InfoRow icon={Umbrella} label="Daily precip" value={data.daily.precipitationSum?.[0] != null ? `${data.daily.precipitationSum[0]} mm` : '—'} />
                  </div>
                </div>
              </div>
              </section>
            </div>
          </>
        )}

        {(!city || !data) && !loading && (
          <div className="card glass p-6 text-sm text-slate-800 dark:text-slate-300">Search a city to see a beautifully detailed forecast.</div>
        )}
      </div>
    </main>
  )
}

type HighlightItem = {
  label: string
  value: string
  hint: string
  icon: LucideIcon
}

type HourlySlice = {
  time: string
  temp: number
  feel: number
  code: number
  precip?: number
  uv?: number
  rain?: number
  wind?: number
  gust?: number
  direction?: number
  humidity?: number
}

function HighlightCard({ item }: { item: HighlightItem }) {
  const Icon = item.icon
  return (
    <div className="rounded-2xl border border-white/15 bg-white/60 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:bg-white/10">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-primary">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-700 dark:text-slate-400">{item.label}</p>
          <p className="text-lg font-semibold text-slate-950 dark:text-slate-50">{item.value}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-800 dark:text-slate-300">{item.hint}</p>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/50 px-4 py-3 text-sm dark:bg-white/10">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-700 dark:text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-950 dark:text-slate-50">{value}</p>
      </div>
    </div>
  )
}

function Pill({ children }: { children: ReactNode }) {
  return <span className="rounded-full border border-white/20 bg-white/40 px-3 py-1 text-xs font-medium text-slate-900 dark:bg-white/5 dark:text-slate-100">{children}</span>
}

function formatTime(value?: string) {
  if (!value) return '—'
  return format(new Date(value), 'HH:mm')
}

function VisualInsights({ slices, data, currentIdx }: { slices: HourlySlice[]; data: WeatherBundle; currentIdx: number }) {
  if (!slices.length) return null
  const temps = slices.map((h) => h.temp)
  const precipValues = slices.map((h) => h.precip ?? 0)
  const labels = slices.map((h) => format(new Date(h.time), 'HH'))
  const high = Math.max(...temps)
  const low = Math.min(...temps)
  const currentUv = data.hourly.uvIndex?.[currentIdx] ?? data.daily.uvIndexMax?.[0] ?? 0
  const windSpeeds = slices.map((h) => h.wind ?? 0)
  const windGusts = slices.map((h) => h.gust ?? h.wind ?? 0)
  const windDirections = slices.map((h) => h.direction ?? NaN)
  const highLabel = labels[temps.indexOf(high)] ?? ''
  const lowLabel = labels[temps.indexOf(low)] ?? ''
  const tempSummary = `Hourly highs reach ${high}° around ${highLabel}h and dip to ${low}° near ${lowLabel}h.`

  return (
    <section className="card glass p-6">
      <h3 className="font-medium text-slate-950 dark:text-slate-50">Visual insights</h3>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr] min-w-0">
        <div className="space-y-6 min-w-0">
          <div className="rounded-2xl border border-white/10 bg-white/60 p-4 shadow-sm dark:bg-white/10 min-w-0 overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-700 dark:text-slate-400">Temperature trend</p>
                <p className="text-lg font-semibold text-slate-950 dark:text-slate-50">Next 12 hours</p>
              </div>
              <div className="text-xs text-right text-slate-700 dark:text-slate-400">
                <div>High {high}°</div>
                <div>Low {low}°</div>
              </div>
            </div>
            <TemperatureTrendChart className="mt-4" values={temps} labels={labels} height={200} />
            <p className="mt-3 text-xs text-slate-800 dark:text-slate-300">{tempSummary}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/60 p-4 shadow-sm dark:bg-white/10 min-w-0 overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-700 dark:text-slate-400">Precipitation chance</p>
                <p className="text-lg font-semibold text-slate-950 dark:text-slate-50">Rain probability</p>
              </div>
              <span className="text-xs text-slate-700 dark:text-slate-400">%</span>
            </div>
            <MiniBarChart className="mt-4" values={precipValues} labels={labels} labelStep={3} color="#38bdf8" />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/60 p-4 shadow-sm dark:bg-white/10 min-w-0 overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-700 dark:text-slate-400">Wind orientation</p>
                <p className="text-lg font-semibold text-slate-950 dark:text-slate-50">Speed & gusts by bearing</p>
              </div>
            </div>
            <WindRose className="mt-4" speeds={windSpeeds} gusts={windGusts} directions={windDirections} height={220} />
            <p className="mt-3 text-xs text-slate-800 dark:text-slate-300">Polar view shows the compass direction of breeze and gust strength over the next 12 hours.</p>
          </div>
        </div>
  <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/50 p-6 text-sm shadow-sm dark:bg-white/10 min-w-0 overflow-hidden">
          <UVGauge current={currentUv} maxToday={data.daily.uvIndexMax?.[0]} />
        </div>
      </div>
    </section>
  )
}

function UVGauge({ current, maxToday }: { current: number; maxToday?: number }) {
  const meta = getUvMeta(current)
  const summary = meta.description + (Number.isFinite(maxToday ?? NaN) ? ` · Today's max ${maxToday!.toFixed(1)}` : '')
  return (
    <>
      <RadialGauge value={current} color={meta.color} label={`${meta.label}`} subLabel={summary} />
      <div className="mt-2 space-y-2 text-xs text-slate-800 dark:text-slate-300">
        <p>UV now: <span className="font-medium text-slate-950 dark:text-slate-100">{current.toFixed(1)}</span></p>
        <p>{meta.tip}</p>
      </div>
    </>
  )
}

function TemperatureSummaryCard({ city, data, currentIdx, slices }: { city: GeoResult; data: WeatherBundle; currentIdx: number; slices: HourlySlice[] }) {
  if (!slices.length) {
    const now = data.hourly.time[currentIdx]
    const apparentNow = data.current.apparent ?? data.current.temperature
    const description = describe(data.current.weatherCode).label
    return (
      <div className="card glass relative overflow-hidden p-6 md:p-8 space-y-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs uppercase tracking-[0.35em] text-slate-800 dark:text-slate-300">Currently</span>
            <h2 className="mt-1 text-3xl font-semibold text-slate-950 dark:text-slate-50">{city.name}{city.country ? `, ${city.country}` : ''}</h2>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-300">Lat {city.latitude.toFixed(2)} · Lon {city.longitude.toFixed(2)} · {data.timezone}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-800 dark:text-slate-300">
              <Pill>{description}</Pill>
              <Pill>Humidity {Math.round(data.current.humidity)}%</Pill>
              <Pill>Updated {now ? format(new Date(now), 'HH:mm') : 'just now'}</Pill>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-3xl bg-white/40 px-5 py-4 text-slate-900 shadow-md backdrop-blur-lg dark:bg-white/10 dark:text-slate-100">
            <div className="rounded-full bg-white/60 p-4 text-primary shadow-inner dark:bg-white/5">
              <WeatherIcon code={data.current.weatherCode} className="h-8 w-8" />
            </div>
            <div>
              <div className="text-5xl font-semibold leading-none text-slate-950 dark:text-slate-50">{Math.round(data.current.temperature)}°</div>
              <div className="text-sm text-slate-800 dark:text-slate-300">Feels {Math.round(apparentNow)}°</div>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/60 p-4 text-sm text-slate-800 dark:text-slate-300 dark:bg-white/10">
          Hourly data unavailable right now — check back soon for comfort and cloud trends.
        </div>
      </div>
    )
  }

  const temps = slices.map((h) => h.temp)
  const feels = slices.map((h) => h.feel)
  const labels = slices.map((h) => format(new Date(h.time), 'HH'))
  const high = Math.max(...temps)
  const low = Math.min(...temps)
  const now = data.hourly.time[currentIdx]
  const humidityTrend = slices.map((h) => h.humidity ?? Number.NaN)
  const apparentNow = data.current.apparent ?? data.current.temperature
  const description = describe(data.current.weatherCode).label
  const comfortDelta = slices.map((h) => (h.feel ?? h.temp) - h.temp)
  const warmestDelta = Math.max(...comfortDelta)
  const coolestDelta = Math.min(...comfortDelta)
  const warmestHour = labels[comfortDelta.indexOf(warmestDelta)] ?? ''
  const coolestHour = labels[comfortDelta.indexOf(coolestDelta)] ?? ''
  const comfortSummaryParts: string[] = []
  if (Number.isFinite(warmestDelta) && warmestDelta > 0.5) {
    comfortSummaryParts.push(`feels about ${warmestDelta.toFixed(1)}° warmer near ${warmestHour}h`)
  }
  if (Number.isFinite(coolestDelta) && coolestDelta < -0.5) {
    comfortSummaryParts.push(`drops roughly ${Math.abs(coolestDelta).toFixed(1)}° cooler around ${coolestHour}h`)
  }
  const comfortSummary = comfortSummaryParts.length
    ? `Feels-like reading ${comfortSummaryParts.join(' and ')}.`
    : 'Feels-like values track closely with the forecast temperature.'

  const humidityValues = humidityTrend.filter((value) => Number.isFinite(value)) as number[]
  const humidityHigh = humidityValues.length ? Math.round(Math.max(...humidityValues)) : null
  const humidityLow = humidityValues.length ? Math.round(Math.min(...humidityValues)) : null
  const humiditySummary = humidityValues.length
    ? `Humidity ranges between ${humidityLow}% and ${humidityHigh}%.`
    : 'Humidity outlook unavailable for these hours.'

  return (
    <div className="card glass relative overflow-hidden p-6 md:p-8 space-y-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="text-xs uppercase tracking-[0.35em] text-slate-800 dark:text-slate-300">Currently</span>
          <h2 className="mt-1 text-3xl font-semibold text-slate-950 dark:text-slate-50">{city.name}{city.country ? `, ${city.country}` : ''}</h2>
          <p className="mt-1 text-sm text-slate-800 dark:text-slate-300">Lat {city.latitude.toFixed(2)} · Lon {city.longitude.toFixed(2)} · {data.timezone}</p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-800 dark:text-slate-300">
            <Pill>{description}</Pill>
            <Pill>Humidity {Math.round(data.current.humidity)}%</Pill>
            <Pill>Updated {now ? format(new Date(now), 'HH:mm') : 'just now'}</Pill>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-3xl bg-white/40 px-5 py-4 text-slate-950 shadow-md backdrop-blur-lg dark:bg-white/10 dark:text-slate-100">
          <div className="rounded-full bg-white/60 p-4 text-primary shadow-inner dark:bg-white/5">
            <WeatherIcon code={data.current.weatherCode} className="h-8 w-8" />
          </div>
          <div>
            <div className="text-5xl font-semibold leading-none text-slate-950 dark:text-slate-50">{Math.round(data.current.temperature)}°</div>
            <div className="text-sm text-slate-800 dark:text-slate-300">Feels {Math.round(apparentNow)}°</div>
          </div>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 min-w-0">
        <div className="rounded-2xl border border-white/10 bg-white/60 p-4 dark:bg-white/10 min-w-0 overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-700 dark:text-slate-400">Comfort track</p>
              <p className="text-lg font-semibold text-slate-950 dark:text-slate-50">Actual vs feels-like</p>
            </div>
            <div className="text-xs text-right text-slate-700 dark:text-slate-400">
              <div>High {high}°</div>
              <div>Low {low}°</div>
            </div>
          </div>
          <TemperatureComparisonChart className="mt-3" actual={temps} apparent={feels} labels={labels} height={180} />
          <p className="mt-2 text-xs text-slate-800 dark:text-slate-300">{comfortSummary}</p>
        </div>
  <div className="rounded-2xl border border-white/10 bg-white/60 p-4 dark:bg-white/10 min-w-0 overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-700 dark:text-slate-400">Humidity outlook</p>
              <p className="text-lg font-semibold text-slate-950 dark:text-slate-50">Next 12 hours</p>
            </div>
            <span className="text-xs text-slate-700 dark:text-slate-400">%</span>
          </div>
          <HumidityTrendChart className="mt-3" values={humidityTrend} labels={labels} height={180} />
          <p className="mt-2 text-xs text-slate-800 dark:text-slate-300">{humiditySummary}</p>
        </div>
      </div>
    </div>
  )
}

function getUvMeta(value?: number) {
  if (value == null || !Number.isFinite(value)) {
    return {
      label: 'No data',
      description: 'UV data not available',
      color: '#94a3b8',
      tip: 'Check again later for UV information.',
    }
  }
  if (value < 3) {
    return {
      label: 'Low',
      description: 'Minimal risk for most people',
      color: '#22c55e',
      tip: 'Sunscreen optional. Sunglasses recommended.',
    }
  }
  if (value < 6) {
    return {
      label: 'Moderate',
      description: 'Protection advised during midday',
      color: '#facc15',
      tip: 'Wear SPF 30+ and seek shade around noon.',
    }
  }
  if (value < 8) {
    return {
      label: 'High',
      description: 'Harmful exposure possible in minutes',
      color: '#f97316',
      tip: 'Apply SPF 30+, wear a hat, and limit midday sun.',
    }
  }
  if (value < 11) {
    return {
      label: 'Very high',
      description: 'Take full precautions',
      color: '#ef4444',
      tip: 'SPF 50+, sunglasses, and long sleeves strongly advised.',
    }
  }
  return {
    label: 'Extreme',
    description: 'Avoid direct sun exposure',
    color: '#db2777',
    tip: 'Stay indoors or in shade, reapply SPF frequently.',
  }
}
