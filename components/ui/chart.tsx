'use client'

import * as React from 'react'
import * as RechartsPrimitive from 'recharts'
import { cn } from '@/lib/utils'

const THEMES = { light: '', dark: '.dark' } as const

export type ChartConfig = {
  [key: string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
}

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) {
    throw new Error('useChart must be used within ChartContainer')
  }
  return context
}

/* ------------------------- CONTAINER ------------------------- */

export function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<'div'> & {
  config: ChartConfig
  children: React.ReactNode
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart={chartId}
        className={cn('w-full h-[320px]', className)}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {children}
      </div>
    </ChartContext.Provider>
  )
}

/* ------------------------- STYLE ------------------------- */

const ChartStyle = ({
  id,
  config,
}: {
  id: string
  config: ChartConfig
}) => {
  const colorConfig = Object.entries(config).filter(
    ([, c]) => c.theme || c.color
  )

  if (!colorConfig.length) return null

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, item]) => {
    const color =
      item.theme?.[theme as keyof typeof item.theme] || item.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .filter(Boolean)
  .join('\n')}
}
`)
          .join('\n'),
      }}
    />
  )
}

/* ------------------------- TOOLTIP ------------------------- */

export const ChartTooltip = RechartsPrimitive.Tooltip

export function ChartTooltipContent(props: any) {
  const { active, payload, label, className, formatter } = props

  if (!active || !payload?.length) return null

  return (
    <div className={cn('rounded-md border bg-white p-2 shadow-sm', className)}>
      {label && <div className="mb-1 text-xs font-medium">{label}</div>}

      <div className="space-y-1">
        {payload.map((item: any, index: number) => {
          const value = item?.value

          const formatted =
            typeof formatter === 'function'
              ? formatter(value, item?.name ?? '', item, index, payload)
              : value

          return (
            <div
              key={index}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ backgroundColor: item?.color }}
                />
                <span>{item?.name}</span>
              </div>

              <div className="font-medium">{formatted}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------- LEGEND ------------------------- */

export const ChartLegend = RechartsPrimitive.Legend

export function ChartLegendContent({
  className,
  payload,
  verticalAlign = 'bottom',
}: {
  className?: string
  payload?: any[]
  verticalAlign?: 'top' | 'bottom'
}) {
  const { config } = useChart()

  if (!payload?.length) return null

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-4',
        verticalAlign === 'top' ? 'pb-3' : 'pt-3',
        className
      )}
    >
      {payload.map((item: any, index: number) => {
        const key = String(item?.dataKey || item?.value)
        const itemConfig = config[key]

        return (
          <div key={index} className="flex items-center gap-2 text-xs">
            <div
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: item?.color }}
            />
            <span>{itemConfig?.label ?? key}</span>
          </div>
        )
      })}
    </div>
  )
}