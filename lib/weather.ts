export type GeoResult = {
  id: number
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
  timezone?: string
}

export type CurrentWeather = {
  temperature: number
  weatherCode: number
  windSpeed: number
  humidity: number
  apparent?: number
}

export type HourlyWeather = {
  time: string[]
  temperature: number[]
  weatherCode: number[]
  precipitationProb: number[]
  precipitation?: number[]
  rain?: number[]
  snow?: number[]
  uvIndex?: number[]
  pressure?: number[]
  cloudCover?: number[]
  visibility?: number[]
  windGust?: number[]
  windSpeed?: number[]
  windDirection?: number[]
  humidity?: number[]
  apparent?: number[]
}

export type DailyWeather = {
  time: string[]
  weatherCode: number[]
  tMax: number[]
  tMin: number[]
  precipProbMax: number[]
  sunrise?: string[]
  sunset?: string[]
  uvIndexMax?: number[]
  precipitationSum?: number[]
}

export type WeatherBundle = {
  current: CurrentWeather
  hourly: HourlyWeather
  daily: DailyWeather
  timezone: string
}

const GEOCODE_BASE = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast'

export async function searchCities(query: string, count = 8): Promise<GeoResult[]> {
  if (!query.trim()) return []
  const url = `${GEOCODE_BASE}?name=${encodeURIComponent(query)}&count=${count}&language=en&format=json`
  const res = await fetch(url, { next: { revalidate: 60 } })
  if (!res.ok) throw new Error(`Geocode failed: ${res.status}`)
  const data = await res.json()
  return (data.results || []).map((r: any) => ({
    id: r.id,
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }))
}

export async function fetchWeather(lat: number, lon: number, tz?: string): Promise<WeatherBundle> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,apparent_temperature',
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'weather_code',
      'precipitation_probability',
      'precipitation',
      'rain',
      'snowfall',
      'uv_index',
      'surface_pressure',
      'cloud_cover',
      'visibility',
      'wind_speed_10m',
      'wind_gusts_10m',
      'wind_direction_10m',
      'relative_humidity_2m',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_probability_max',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
    ].join(','),
    timezone: tz || 'auto',
  })
  const url = `${FORECAST_BASE}?${params.toString()}`
  const res = await fetch(url, { next: { revalidate: 300 } })
  if (!res.ok) throw new Error(`Forecast failed: ${res.status}`)
  const data = await res.json()
  return {
    timezone: data.timezone,
    current: {
      temperature: data.current?.temperature_2m ?? 0,
      weatherCode: data.current?.weather_code ?? 0,
      windSpeed: data.current?.wind_speed_10m ?? 0,
      humidity: data.current?.relative_humidity_2m ?? 0,
      apparent: data.current?.apparent_temperature ?? undefined,
    },
    hourly: {
      time: data.hourly?.time ?? [],
      temperature: data.hourly?.temperature_2m ?? [],
      weatherCode: data.hourly?.weather_code ?? [],
      precipitationProb: data.hourly?.precipitation_probability ?? [],
      precipitation: data.hourly?.precipitation ?? [],
      rain: data.hourly?.rain ?? [],
      snow: data.hourly?.snowfall ?? [],
      uvIndex: data.hourly?.uv_index ?? [],
      pressure: data.hourly?.surface_pressure ?? [],
      cloudCover: data.hourly?.cloud_cover ?? [],
      visibility: data.hourly?.visibility ?? [],
      windGust: data.hourly?.wind_gusts_10m ?? [],
      windSpeed: data.hourly?.wind_speed_10m ?? [],
      windDirection: data.hourly?.wind_direction_10m ?? [],
  humidity: data.hourly?.relative_humidity_2m ?? [],
      apparent: data.hourly?.apparent_temperature ?? [],
    },
    daily: {
      time: data.daily?.time ?? [],
      weatherCode: data.daily?.weather_code ?? [],
      tMax: data.daily?.temperature_2m_max ?? [],
      tMin: data.daily?.temperature_2m_min ?? [],
      precipProbMax: data.daily?.precipitation_probability_max ?? [],
      sunrise: data.daily?.sunrise ?? [],
      sunset: data.daily?.sunset ?? [],
      uvIndexMax: data.daily?.uv_index_max ?? [],
      precipitationSum: data.daily?.precipitation_sum ?? [],
    },
  }
}

export const codeMap: Record<number, { label: string; emoji: string }> = {
  0: { label: 'Clear sky', emoji: '☀️' },
  1: { label: 'Mainly clear', emoji: '🌤️' },
  2: { label: 'Partly cloudy', emoji: '⛅' },
  3: { label: 'Overcast', emoji: '☁️' },
  45: { label: 'Fog', emoji: '🌫️' },
  48: { label: 'Depositing rime fog', emoji: '🌫️' },
  51: { label: 'Drizzle', emoji: '🌦️' },
  53: { label: 'Drizzle', emoji: '🌦️' },
  55: { label: 'Dense drizzle', emoji: '🌦️' },
  56: { label: 'Freezing drizzle', emoji: '🌧️' },
  57: { label: 'Freezing drizzle', emoji: '🌧️' },
  61: { label: 'Rain', emoji: '🌧️' },
  63: { label: 'Rain', emoji: '🌧️' },
  65: { label: 'Heavy rain', emoji: '🌧️' },
  66: { label: 'Freezing rain', emoji: '🌧️' },
  67: { label: 'Freezing rain', emoji: '🌧️' },
  71: { label: 'Snow', emoji: '❄️' },
  73: { label: 'Snow', emoji: '❄️' },
  75: { label: 'Heavy snow', emoji: '❄️' },
  77: { label: 'Snow grains', emoji: '🌨️' },
  80: { label: 'Showers', emoji: '🌦️' },
  81: { label: 'Rain showers', emoji: '🌦️' },
  82: { label: 'Heavy showers', emoji: '🌧️' },
  85: { label: 'Snow showers', emoji: '🌨️' },
  86: { label: 'Snow showers', emoji: '🌨️' },
  95: { label: 'Thunderstorm', emoji: '⛈️' },
  96: { label: 'Thunderstorm hail', emoji: '⛈️' },
  99: { label: 'Thunderstorm hail', emoji: '⛈️' },
}

export function describe(code: number) {
  return codeMap[code] || { label: 'Unknown', emoji: '❓' }
}
