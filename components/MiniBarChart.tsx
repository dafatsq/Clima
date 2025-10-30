"use client"

import { useMemo, type CSSProperties } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TooltipProps } from 'recharts/types/component/Tooltip'
import type { Payload } from 'recharts/types/component/DefaultTooltipContent'
import { useMediaQuery } from './useMediaQuery'

type MiniBarChartProps = {
  values: Array<number | undefined>
  labels?: string[]
  max?: number
  color?: string
  className?: string
  labelStep?: number
}

type ChartDatum = {
  label: string
  value: number
  showLabel: boolean
}

const tooltipStyles: CSSProperties = {
  backgroundColor: 'var(--chart-tooltip-bg)',
  border: '1px solid rgba(148, 163, 184, 0.35)',
  borderRadius: 12,
  padding: '8px 12px',
  color: 'var(--chart-tooltip-text)',
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.35)',
}

const tooltipItemStyles: CSSProperties = {
  color: 'var(--chart-tooltip-accent)',
  fontWeight: 600,
}

type MiniBarTooltipPayload = Payload<number, string> & { payload?: ChartDatum }
type MiniBarTooltipProps = TooltipProps<number, string> & { payload?: MiniBarTooltipPayload[] }

function MiniBarTooltip(props: MiniBarTooltipProps) {
  const { active, payload } = props
  const label = (props as { label?: string | number }).label
  if (!active || !payload?.length) return null
  const datum = (payload[0] as MiniBarTooltipPayload) ?? undefined
  const displayLabel = datum?.payload?.label ?? label
  const rawValue = datum?.value
  const numericValue = typeof rawValue === 'number' ? rawValue : Number(rawValue ?? 0)
  const formatted = Number.isFinite(numericValue) ? numericValue.toFixed(0) : '0'
  return (
    <div style={tooltipStyles}>
      <div style={{ fontSize: 11, opacity: 0.7 }}>Hour {displayLabel}</div>
      <div style={tooltipItemStyles}>{formatted}% chance</div>
    </div>
  )
}

export default function MiniBarChart({
  values,
  labels = [],
  max,
  color = '#0ea5e9',
  className = '',
  labelStep = 2,
}: MiniBarChartProps) {
  const isCompact = useMediaQuery('(max-width: 480px)')
  const barSize = isCompact ? 14 : 20
  const chartHeight = isCompact ? 160 : 180
  const tickFontSize = isCompact ? 10 : 11
  const cursorFill = isCompact ? 'rgba(14, 165, 233, 0.18)' : 'rgba(14, 165, 233, 0.12)'

  const { data, peak } = useMemo(() => {
    const sanitized = values.map((v) => (Number.isFinite(v) ? Number(v) : 0))
    const fallback = sanitized.reduce((acc, val) => (val > acc ? val : acc), 0)
    const resolvedPeak = Math.max(max ?? fallback, 1)
    return {
      data: sanitized.map((value, index) => ({
        label: labels[index] ?? `${index + 1}`,
        value,
        showLabel: index % labelStep === 0,
      })) as ChartDatum[],
      peak: resolvedPeak,
    }
  }, [labelStep, labels, max, values])

  if (!data.some((item) => item.value > 0)) {
    return <div className={`text-xs text-slate-700 dark:text-slate-400 ${className}`}>No data</div>
  }

  return (
    <div className={className} style={{ height: chartHeight, minWidth: 0 }}>
      <ResponsiveContainer width="100%" height={chartHeight}>
        <BarChart data={data} barSize={barSize} margin={{ top: 8, bottom: 8, left: 4, right: 4 }}>
          <defs>
            <linearGradient id="mini-bar-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.95} />
              <stop offset="100%" stopColor={color} stopOpacity={0.4} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: tickFontSize, fill: 'var(--chart-axis-color)' }}
            tickFormatter={(value, index) => (data[index]?.showLabel ? value : '')}
          />
          <YAxis domain={[0, peak]} hide />
          <Tooltip cursor={{ fill: cursorFill }} content={<MiniBarTooltip />} wrapperStyle={{ outline: 'none' }} />
          <Bar dataKey="value" radius={[10, 10, 10, 10]} fill="url(#mini-bar-fill)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
