import { useEffect, useRef, type ReactNode } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface PanelProps {
  title?: string
  idx?: string
  sub?: ReactNode
  right?: ReactNode
  className?: string
  bodyClassName?: string
  flush?: boolean
  children: ReactNode
}

/** 切角情报面板：统一标题、序号、副标题与右上角插槽 */
export function Panel({ title, idx, sub, right, className, bodyClassName, flush, children }: PanelProps) {
  return (
    <section className={`panel${className ? ` ${className}` : ''}`}>
      {title && (
        <div className="panel-hd">
          {idx && <span className="idx">{idx}</span>}
          <h3>{title}</h3>
          <i className="hd-line" />
          {sub && <span className="panel-sub">{sub}</span>}
          {right}
        </div>
      )}
      <div className={`panel-body${flush ? ' flush' : ''}${bodyClassName ? ` ${bodyClassName}` : ''}`}>
        {children}
      </div>
    </section>
  )
}

/** ECharts 生命周期封装：初始化、容器自适应、option 更新与销毁 */
export function useChart(option: EChartsOption, deps: unknown[] = [], notMerge = true) {
  const boxRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)
  const optionRef = useRef(option)
  optionRef.current = option

  useEffect(() => {
    if (!boxRef.current) return
    const chart = echarts.init(boxRef.current, undefined, { renderer: 'canvas' })
    chartRef.current = chart
    chart.setOption(optionRef.current, true)
    const ro = new ResizeObserver(() => chart.resize())
    ro.observe(boxRef.current)
    return () => {
      ro.disconnect()
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    chartRef.current?.setOption(option, notMerge)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return boxRef
}

export const fmt = (n: number): string => n.toLocaleString('zh-CN')

export const pct = (n: number, digits = 2): string =>
  `${n > 0 ? '+' : ''}${n.toFixed(digits)}%`

export const toneClass = (n: number): string => (n >= 0 ? 'up' : 'down')

/** 预测差口径：事件强度 - 市场反应 */
export const gapOf = (event: number, reaction: number): number => Math.round(event - reaction)
