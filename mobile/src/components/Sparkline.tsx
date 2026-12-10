import * as React from 'react'
import Svg, { Path } from 'react-native-svg'

import { colors, sizes } from '@/theme/tokens'

type Point = number | null

interface SparklineProps {
  points: Point[]
  testID?: string
  strokeColor?: keyof typeof colors
  width?: number
  height?: number
  strokeWidth?: number
}

/**
 * Mini sparkline: 48x20, mint stroke 1.5.
 * Missing points (null) break the line into gaps — never drawn as zero.
 * Renders null when fewer than 2 valid points exist.
 */
export function Sparkline({
  points,
  testID,
  strokeColor = 'mint',
  width = sizes.sparkline.width,
  height = sizes.sparkline.height,
  strokeWidth = sizes.sparkline.stroke,
}: SparklineProps) {
  const valid = points.map((p, i) => (p === null ? null : { x: i, y: p }))

  if (valid.filter(Boolean).length < 2) {
    return null
  }

  const paths = buildPaths(valid, width, height)
  if (paths.length === 0) {
    return null
  }

  return (
    <Svg testID={testID} width={width} height={height}>
      {paths.map((d, i) => (
        <Path
          key={i}
          d={d}
          stroke={colors[strokeColor]}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  )
}

/**
 * Split points into contiguous runs of non-null values; each run with >= 2
 * points becomes one SVG sub-path. Gaps between runs are left empty.
 */
function buildPaths(
  points: (null | { x: number; y: number })[],
  width: number,
  height: number,
): string[] {
  const paths: string[] = []
  let run: { x: number; y: number }[] = []

  const flush = () => {
    if (run.length >= 2) {
      paths.push(toPathData(run, width, height))
    }
    run = []
  }

  for (const point of points) {
    if (point === null) {
      flush()
    } else {
      run.push(point)
    }
  }
  flush()

  return paths
}

function toPathData(run: { x: number; y: number }[], width: number, height: number): string {
  const xs = run.map((p) => p.x)
  const ys = run.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)

  const xRange = maxX - minX || 1
  const yRange = maxY - minY || 1

  const parts: string[] = []
  run.forEach((p, i) => {
    const x = ((p.x - minX) / xRange) * width
    const y = height - ((p.y - minY) / yRange) * height
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
  })
  return parts.join(' ')
}
