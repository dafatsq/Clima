"use client"

import dynamic from 'next/dynamic'
import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { useMediaQuery } from './useMediaQuery'

const ReactECharts = dynamic<any>(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => <div className="text-xs text-slate-700 dark:text-slate-400">Loading temperature chart…</div>,
})

type TemperatureComparisonChartProps = {
  actual: Array<number | null | undefined>
  apparent: Array<number | null | undefined>
  labels: string[]
  height?: number
  className?: string
}

type DataPoint = {
  label: string
  actual: number | null
  apparent: number | null
}

export default function TemperatureComparisonChart({
  actual,
  apparent,
  labels,
  height = 220,
  className = '',
}: TemperatureComparisonChartProps) {
  const isCompact = useMediaQuery('(max-width: 480px)')
  const axisFontSize = isCompact ? 10 : 11
  const tooltipFontSize = isCompact ? 11 : 12
  const legendFontSize = isCompact ? 10 : 11
  const lineWidth = isCompact ? 2.5 : 3
  const pointSize = isCompact ? 5 : 6
  const gridLeft = isCompact ? 38 : 28
  const gridRight = isCompact ? 12 : 16
  const gridBottom = isCompact ? 26 : 18
  const gridTop = isCompact ? 36 : 40

  const { dataset, hasData, minValue, maxValue } = useMemo(() => {
    const length = Math.min(actual.length, apparent.length, labels.length)
    const points: DataPoint[] = []
    let min = Number.POSITIVE_INFINITY
    let max = Number.NEGATIVE_INFINITY

    for (let i = 0; i < length; i++) {
      const temp = Number(actual[i])
      const feel = Number(apparent[i])
      const safeTemp = Number.isFinite(temp) ? temp : null
      const safeFeel = Number.isFinite(feel) ? feel : null
      const label = labels[i] ?? `${i + 1}`
      points.push({ label, actual: safeTemp, apparent: safeFeel })
      if (safeTemp != null) {
        min = Math.min(min, safeTemp)
        max = Math.max(max, safeTemp)
      }
      if (safeFeel != null) {
        min = Math.min(min, safeFeel)
        max = Math.max(max, safeFeel)
      }
    }

    const hasData = points.some((point) => point.actual != null || point.apparent != null)
    if (!hasData) {
      return {
        dataset: points,
        hasData: false,
        minValue: 0,
        maxValue: 1,
      }
    }

    const padding = 2
    const rangeMin = Number.isFinite(min) ? min - padding : 0
    const rangeMax = Number.isFinite(max) ? max + padding : 10

    return {
      dataset: points,
      hasData: true,
      minValue: rangeMin,
      maxValue: rangeMax,
    }
  }, [actual, apparent, labels])

  if (!hasData) {
    return <div className={`text-xs text-slate-700 dark:text-slate-400 ${className}`}>No temperature data</div>
  }

  const categories = dataset.map((point) => point.label)
  const actualData = dataset.map((point) => point.actual)
  const apparentData = dataset.map((point) => point.apparent)

  const option: EChartsOption = useMemo(() => ({
    color: ['#38bdf8', '#6366f1'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'var(--chart-tooltip-bg)',
      padding: 12,
      borderRadius: 12,
      textStyle: { color: 'var(--chart-tooltip-text)', fontSize: tooltipFontSize },
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: 'rgba(56, 189, 248, 0.35)',
          width: 1.5,
        },
      },
      formatter: (params: any) => {
        if (!params?.length) return ''
        const [actualPoint, apparentPoint] = params
        const hourLabel = actualPoint?.axisValue ?? apparentPoint?.axisValue ?? ''
        const actualValue = actualPoint?.data
        const apparentValue = apparentPoint?.data
        const actualText = Number.isFinite(actualValue) ? `${actualValue.toFixed(1)}°` : '—'
        const apparentText = Number.isFinite(apparentValue) ? `${apparentValue.toFixed(1)}°` : '—'
        return `Hour ${hourLabel}<br/>Actual: ${actualText}<br/>Feels like: ${apparentText}`
      },
    },
    legend: {
      data: ['Actual', 'Feels like'],
      icon: 'circle',
      top: 0,
      textStyle: { color: 'var(--chart-axis-color)', fontSize: legendFontSize },
    },
    grid: { left: gridLeft, right: gridRight, top: gridTop, bottom: gridBottom, containLabel: true },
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
      min: minValue,
      max: maxValue,
      axisLabel: { formatter: '{value}°', color: 'var(--chart-axis-color)', fontSize: axisFontSize },
      splitNumber: 4,
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.15)' } },
    },
    series: [
      {
        name: 'Actual',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: pointSize,
        data: actualData,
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
              { offset: 1, color: 'rgba(56, 189, 248, 0.05)' },
            ],
          },
        },
      },
      {
        name: 'Feels like',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: pointSize,
        data: apparentData,
        lineStyle: { width: lineWidth },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(99, 102, 241, 0.3)' },
              { offset: 1, color: 'rgba(99, 102, 241, 0.04)' },
            ],
          },
        },
      },
    ],
  }), [actualData, apparentData, axisFontSize, categories, gridBottom, gridLeft, gridRight, gridTop, legendFontSize, lineWidth, maxValue, minValue, pointSize, tooltipFontSize])

  return (
    <div className={className} style={{ height, minWidth: 0 }}>
      <ReactECharts option={option} style={{ width: '100%', height: '100%' }} opts={{ renderer: 'svg' }} />
    </div>
  )
}
