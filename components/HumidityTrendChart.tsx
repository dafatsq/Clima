"use client"

import dynamic from 'next/dynamic'
import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { useMediaQuery } from './useMediaQuery'

const ReactECharts = dynamic<any>(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => <div className="text-xs text-slate-700 dark:text-slate-400">Loading humidity chart…</div>,
})

type HumidityTrendChartProps = {
  values: Array<number | null | undefined>
  labels: string[]
  height?: number
  className?: string
}

type HumidityPoint = {
  label: string
  value: number | null
}

export default function HumidityTrendChart({ values, labels, height = 160, className = '' }: HumidityTrendChartProps) {
  const isCompact = useMediaQuery('(max-width: 480px)')
  const axisFontSize = isCompact ? 10 : 11
  const tooltipFontSize = isCompact ? 11 : 12
  const lineWidth = isCompact ? 2.5 : 3
  const pointSize = isCompact ? 5 : 6
  const gridLeft = isCompact ? 40 : 30
  const gridRight = isCompact ? 12 : 16
  const gridBottom = isCompact ? 26 : 20

  const { points, hasData, min, max } = useMemo(() => {
    const length = Math.min(values.length, labels.length)
    const data: HumidityPoint[] = []
    let min = Number.POSITIVE_INFINITY
    let max = Number.NEGATIVE_INFINITY

    for (let i = 0; i < length; i++) {
      const raw = Number(values[i])
      const value = Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : null
      const label = labels[i] ?? `${i + 1}`
      data.push({ label, value })
      if (value != null) {
        min = Math.min(min, value)
        max = Math.max(max, value)
      }
    }

    const hasData = data.some((point) => point.value != null)
    if (!hasData) {
      return { points: data, hasData: false, min: 0, max: 100 }
    }

    const padding = 5
    const resolvedMin = Math.max(0, Math.floor(min - padding))
    const resolvedMax = Math.min(100, Math.ceil(max + padding))

    return { points: data, hasData: true, min: resolvedMin, max: resolvedMax }
  }, [labels, values])

  if (!hasData) {
    return <div className={`text-xs text-slate-700 dark:text-slate-400 ${className}`}>No humidity data</div>
  }

  const categories = points.map((point) => point.label)
  const seriesData = points.map((point) => point.value)

  const option: EChartsOption = useMemo(() => ({
    color: ['#38bdf8'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'var(--chart-tooltip-bg)',
      padding: 10,
      borderRadius: 12,
      textStyle: { color: 'var(--chart-tooltip-text)', fontSize: tooltipFontSize },
      formatter: (params: any) => {
        if (!params?.length) return ''
        const item = params[0]
        const label = item?.axisValue ?? ''
        const value = item?.data
        const display = Number.isFinite(value) ? `${value.toFixed(0)}%` : '—'
        return `Hour ${label}<br/>Humidity: ${display}`
      },
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: 'rgba(56, 189, 248, 0.35)',
          width: 1.5,
        },
      },
    },
    grid: { left: gridLeft, right: gridRight, top: 24, bottom: gridBottom, containLabel: true },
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
      axisLabel: { formatter: '{value}%', color: 'var(--chart-axis-color)', fontSize: axisFontSize },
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
              { offset: 0, color: 'rgba(56, 189, 248, 0.35)' },
              { offset: 1, color: 'rgba(56, 189, 248, 0.04)' },
            ],
          },
        },
      },
    ],
  }), [axisFontSize, categories, gridBottom, gridLeft, gridRight, lineWidth, max, min, pointSize, seriesData, tooltipFontSize])

  return (
    <div className={className} style={{ height, minWidth: 0 }}>
      <ReactECharts option={option} style={{ width: '100%', height: '100%' }} opts={{ renderer: 'svg' }} />
    </div>
  )
}
