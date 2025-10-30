"use client"

import { useMemo } from 'react'
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts'

type RadialGaugeProps = {
  value?: number
  max?: number
  size?: number
  color?: string
  label?: string
  subLabel?: string
  className?: string
}

export default function RadialGauge({
  value = 0,
  max = 11,
  size = 160,
  color = '#0ea5e9',
  label,
  subLabel,
  className = 'text-slate-900 dark:text-slate-100',
}: RadialGaugeProps) {
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(value, max)) : 0
  const chartData = useMemo(() => [{ name: label ?? 'Gauge', value: safeValue, fill: color }], [color, label, safeValue])

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            data={chartData}
            innerRadius="60%"
            outerRadius="100%"
            startAngle={225}
            endAngle={-45}
          >
            <PolarAngleAxis type="number" domain={[0, max]} tick={false} />
            <RadialBar
              background={{ fill: 'rgba(148, 163, 184, 0.35)' }}
              cornerRadius={16}
              dataKey="value"
              fill={color}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-semibold" style={{ color }}>
            {safeValue.toFixed(1)}
          </span>
          {label && (
            <span className="text-xs font-medium text-slate-800 dark:text-slate-300">
              {label}
            </span>
          )}
        </div>
      </div>
      {subLabel && <p className="max-w-[12rem] text-center text-xs text-slate-800 dark:text-slate-300">{subLabel}</p>}
    </div>
  )
}
