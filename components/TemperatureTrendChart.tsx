"use client"

import dynamic from 'next/dynamic'
import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { useMediaQuery } from './useMediaQuery'

const ReactECharts = dynamic<any>(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => <div className="text-xs text-slate-700 dark:text-slate-400">Loading temperature chart…</div>,
})

type TemperatureTrendChartProps = {
  values: Array<number | null | undefined>
  labels: string[]
  height?: number
  className?: string
}

type TrendPoint = {
  label: string
  value: number | null
}

export default function TemperatureTrendChart({ values, labels, height = 180, className = '' }: TemperatureTrendChartProps) {
  const isCompact = useMediaQuery('(max-width: 480px)')
  const axisFontSize = isCompact ? 10 : 11
  const tooltipFontSize = isCompact ? 11 : 12
  const lineWidth = isCompact ? 2.5 : 3
  const markerSize = isCompact ? 36 : 44
  const pointSize = isCompact ? 5 : 6
  const gridLeft = isCompact ? 42 : 30
  const gridRight = isCompact ? 12 : 16
  const gridBottom = isCompact ? 28 : 20

  const { dataset, hasData, min, max } = useMemo(() => {
    const length = Math.min(values.length, labels.length)
    const data: TrendPoint[] = []
    let min = Number.POSITIVE_INFINITY
    let max = Number.NEGATIVE_INFINITY

    for (let i = 0; i < length; i++) {
      const raw = Number(values[i])
      const value = Number.isFinite(raw) ? raw : null
      const label = labels[i] ?? `${i + 1}`
      data.push({ label, value })
      if (value != null) {
        min = Math.min(min, value)
        max = Math.max(max, value)
      }
    }

    const hasData = data.some((point) => point.value != null)
    if (!hasData) {
      return { dataset: data, hasData: false, min: 0, max: 1 }
    }

    const padding = Math.max(2, Math.round((max - min) * 0.1))
    const resolvedMin = Math.floor(min - padding)
    const resolvedMax = Math.ceil(max + padding)

    return { dataset: data, hasData: true, min: resolvedMin, max: resolvedMax }
  }, [labels, values])

  if (!hasData) {
    return <div className={`text-xs text-slate-700 dark:text-slate-400 ${className}`}>No temperature data</div>
  }

  const categories = dataset.map((point) => point.label)
  const seriesData = dataset.map((point) => point.value)

  const option: EChartsOption = useMemo(() => ({
    color: ['#6366f1'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'var(--chart-tooltip-bg)',
      padding: 12,
      borderRadius: 12,
      textStyle: { color: 'var(--chart-tooltip-text)', fontSize: tooltipFontSize },
      formatter: (params: any) => {
        if (!params?.length) return ''
        const entry = params[0]
        const axisLabel = entry?.axisValue ?? ''
        const value = entry?.data
        const display = Number.isFinite(value) ? `${value.toFixed(1)}°` : '—'
        return `Hour ${axisLabel}<br/>Temperature: ${display}`
      },
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: 'rgba(99, 102, 241, 0.35)',
          width: 1.5,
        },
      },
    },
    grid: { left: gridLeft, right: gridRight, top: 28, bottom: gridBottom, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLabel: { color: 'var(--chart-axis-color)', fontSize: axisFontSize },
      axisLine: { lineStyle: { color: 'var(--chart-axis-color-muted)' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min,
      max,
      axisLabel: { formatter: '{value}°', color: 'var(--chart-axis-color)', fontSize: axisFontSize },
      splitNumber: 4,
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.18)' } },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: pointSize,
        data: seriesData,
        lineStyle: { width: lineWidth },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(99, 102, 241, 0.35)' },
              { offset: 1, color: 'rgba(99, 102, 241, 0.05)' },
            ],
          },
        },
        markPoint: {
          symbolSize: markerSize,
          label: { color: '#1e293b', fontWeight: 600, formatter: '{c}°', fontSize: isCompact ? 12 : 13 },
          data: [
            { type: 'max', name: 'High' },
            { type: 'min', name: 'Low' },
          ],
          itemStyle: {
            color: '#c7d2fe',
            borderColor: '#6366f1',
            borderWidth: 1,
          },
        },
      },
    ],
  }), [axisFontSize, categories, gridBottom, gridLeft, gridRight, lineWidth, markerSize, max, min, pointSize, seriesData, tooltipFontSize, isCompact])

  return (
    <div className={className} style={{ height, minWidth: 0 }}>
      <ReactECharts option={option} style={{ width: '100%', height: '100%' }} opts={{ renderer: 'svg' }} />
    </div>
  )
}
