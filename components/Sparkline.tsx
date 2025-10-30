"use client"

import { useId, useMemo } from 'react'
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

type SparklineProps = {
  values: number[]
  min?: number
  max?: number
  stroke?: string
  fill?: string
  strokeWidth?: number
  className?: string
  height?: number
  showDots?: boolean
}

export default function Sparkline({
  values,
  min,
  max,
  stroke,
  fill,
  strokeWidth = 2.5,
  className = '',
  height = 80,
  showDots = false,
}: SparklineProps) {
  const gradientId = useId()
  const sanitized = useMemo(() => values.filter((v) => Number.isFinite(v)), [values])

  if (sanitized.length < 2) {
    return <div className={`text-xs text-slate-700 dark:text-slate-400 ${className}`}>No data</div>
  }

  const data = sanitized.map((value, index) => ({ index, value }))
  const domain: [number, number] = [
    min ?? Math.min(...sanitized),
    max ?? Math.max(...sanitized),
  ]
  const strokeColor = stroke ?? `url(#${gradientId}-stroke)`
  const fillColor = fill ?? `url(#${gradientId}-fill)`

  return (
    <div className={className} style={height ? { height } : undefined}>
      <ResponsiveContainer width="100%" height={height ?? 80}>
        <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`${gradientId}-stroke`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={1} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={1} />
            </linearGradient>
            <linearGradient id={`${gradientId}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="index" hide tickLine={false} axisLine={false} />
          <YAxis domain={domain} hide />
          <Area
            type="monotone"
            dataKey="value"
            stroke={strokeColor}
            fill={fillColor}
            strokeWidth={strokeWidth}
            dot={showDots ? { r: strokeWidth * 1.2, stroke: '#fff', strokeWidth: strokeWidth * 0.4 } : false}
            activeDot={showDots ? { r: strokeWidth * 1.4 } : { r: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
