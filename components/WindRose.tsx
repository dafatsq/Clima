"use client"

import dynamic from 'next/dynamic'
import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'

type WindRoseProps = {
  speeds: Array<number | undefined>
  gusts?: Array<number | undefined>
  directions: Array<number | undefined>
  className?: string
  height?: number
}

const ReactECharts = dynamic<any>(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => <div className="text-xs text-slate-700 dark:text-slate-400">Loading wind rose…</div>,
})

type BucketStat = {
  label: string
  min: number
  max: number
}

const bucketDefs: BucketStat[] = [
  { label: 'N', min: 337.5, max: 360 },
  { label: 'NE', min: 22.5, max: 67.5 },
  { label: 'E', min: 67.5, max: 112.5 },
  { label: 'SE', min: 112.5, max: 157.5 },
  { label: 'S', min: 157.5, max: 202.5 },
  { label: 'SW', min: 202.5, max: 247.5 },
  { label: 'W', min: 247.5, max: 292.5 },
  { label: 'NW', min: 292.5, max: 337.5 },
]

function resolveBucket(angle: number) {
  const normalized = ((angle % 360) + 360) % 360
  if (normalized < 22.5 || normalized >= 337.5) return 0
  for (let i = 1; i < bucketDefs.length; i++) {
    const bucket = bucketDefs[i]
    if (normalized >= bucket.min && normalized < bucket.max) return i
  }
  return 0
}

export default function WindRose({ speeds, gusts, directions, className = '', height = 240 }: WindRoseProps) {
  const { labels, speedData, gustData, maxValue, hasData } = useMemo(() => {
    const aggregates = bucketDefs.map(() => ({
      count: 0,
      speedSum: 0,
      gustMax: 0,
    }))

    directions.forEach((dir, index) => {
      if (!Number.isFinite(dir)) return
      const bucketIndex = resolveBucket(Number(dir))
      const speed = Number.isFinite(speeds[index]) ? Number(speeds[index]) : 0
      const gust = Number.isFinite(gusts?.[index]) ? Number(gusts?.[index]) : speed
      const bucket = aggregates[bucketIndex]
      bucket.count += 1
      bucket.speedSum += speed
      bucket.gustMax = Math.max(bucket.gustMax, gust, speed)
    })

    const labels = bucketDefs.map((bucket) => bucket.label)
    const speedData = aggregates.map((bucket) => (bucket.count ? Number((bucket.speedSum / bucket.count).toFixed(2)) : 0))
    const gustData = aggregates.map((bucket) => Number(bucket.gustMax.toFixed(2)))
    const maxValue = Math.max(...gustData, 1)
    const hasData = speedData.some((value) => value > 0) || gustData.some((value) => value > 0)
    return { labels, speedData, gustData, maxValue, hasData }
  }, [directions, gusts, speeds])

  if (!hasData) {
    return <div className={`text-xs text-slate-700 dark:text-slate-400 ${className}`}>No wind data</div>
  }

  const option: EChartsOption = useMemo(() => ({
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        if (!params || typeof params.value !== 'number') return ''
        const label = params.name || ''
        const series = params.seriesName || ''
        return `${label}<br/>${series}: ${params.value.toFixed(1)} m/s`
      },
    },
    legend: {
      bottom: 0,
      icon: 'circle',
      textStyle: { color: 'rgba(148, 163, 184, 0.85)', fontSize: 11 },
    },
    angleAxis: {
      type: 'category',
      data: labels,
      startAngle: 90,
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.25)' } },
      axisLabel: { color: 'rgba(148, 163, 184, 0.85)', fontSize: 11 },
      axisTick: { show: false },
    },
    radiusAxis: {
      min: 0,
      max: maxValue,
      axisLabel: { color: 'rgba(148, 163, 184, 0.7)', formatter: (value: number) => `${value}` },
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.25)' } },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.2)' } },
    },
    polar: {},
    color: ['#0ea5e9', '#38bdf8'],
    series: [
      {
        type: 'bar',
        data: speedData,
        name: 'Wind speed',
        coordinateSystem: 'polar',
        roundCap: true,
        barWidth: 20,
        itemStyle: {
          opacity: 0.9,
        },
      },
      {
        type: 'bar',
        data: gustData,
        name: 'Wind gust',
        coordinateSystem: 'polar',
        roundCap: true,
        barWidth: 8,
        z: 5,
        itemStyle: {
          opacity: 0.7,
        },
      },
    ],
  }), [gustData, labels, maxValue, speedData])

  return (
    <div className={className} style={{ height, minWidth: 0 }}>
      <ReactECharts option={option} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
    </div>
  )
}
