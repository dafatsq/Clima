import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Sun } from 'lucide-react'
import { describe } from '@/lib/weather'

export default function WeatherIcon({ code, className = 'w-6 h-6' }: { code: number; className?: string }) {
  const label = describe(code).label
  const map: Record<string, JSX.Element> = {
    Clear: <Sun className={className} />,
    'Mainly clear': <CloudSun className={className} />,
    'Partly cloudy': <CloudSun className={className} />,
    Overcast: <Cloud className={className} />,
    Fog: <CloudFog className={className} />,
    Drizzle: <CloudDrizzle className={className} />,
    Rain: <CloudRain className={className} />,
    Snow: <CloudSnow className={className} />,
    Showers: <CloudRain className={className} />,
    Thunderstorm: <CloudLightning className={className} />,
  }
  const key = Object.keys(map).find(k => label.startsWith(k))
  return key ? map[key] : <CloudMoon className={className} />
}
