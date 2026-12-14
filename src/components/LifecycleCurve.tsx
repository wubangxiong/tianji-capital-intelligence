import { useEffect, useMemo, useState } from 'react'
import type { EChartsOption } from 'echarts'
import { LIFECYCLE_STAGES } from '../data/demo'
import { useApp } from '../store'
import { themeById } from '../data/demo'
import { Panel, useChart } from './shared'

const CURVE = [10, 24, 38, 54, 72, 92, 66, 30]

export default function LifecycleCurve() {
  const selectedTheme = useApp((s) => s.selectedTheme)
  const theme = themeById(selectedTheme)
  const stageIdx = Math.max(
    0,
    LIFECYCLE_STAGES.findIndex((s) => s.name === theme.lifecycle),
  )
  const [focusIdx, setFocusIdx] = useState<number | null>(null)
  useEffect(() => setFocusIdx(null), [selectedTheme])
  const viewIdx = focusIdx ?? stageIdx
  const stage = LIFECYCLE_STAGES[viewIdx]

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 800,
      backgroundColor: 'transparent',
      grid: { left: 6, right: 12, top: 16, bottom: 22 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(6,12,21,0.96)',
        borderColor: 'rgba(255,211,105,0.3)',
        textStyle: { color: '#cdd8e7', fontSize: 10 },
        formatter: (p: unknown) => {
          const arr = Array.isArray(p) ? p : [p]
          const i = (arr[0] as { dataIndex?: number })?.dataIndex ?? 0
          const s = LIFECYCLE_STAGES[i]
          return `<b style="color:${s.color}">${s.name}</b><br/>${s.desc}`
        },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: LIFECYCLE_STAGES.map((s) => s.name.replace('期', '')),
        axisLine: { lineStyle: { color: 'rgba(120,150,190,0.16)' } },
        axisTick: { show: false },
        axisLabel: { color: '#6f7f96', fontSize: 8, interval: 0, rotate: 24 },
      },
      yAxis: { type: 'value', show: false, min: 0, max: 104 },
      series: [
        {
          type: 'line',
          data: CURVE,
          smooth: 0.42,
          symbol: 'circle',
          symbolSize: 4,
          lineStyle: {
            width: 1.6,
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: '#00E5FF' },
                { offset: 0.6, color: '#FFD369' },
                { offset: 1, color: '#FF365C' },
              ],
            },
          },
          itemStyle: { color: '#8292AB', borderColor: 'rgba(4,8,14,0.9)', borderWidth: 1 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255,211,105,0.22)' },
                { offset: 1, color: 'rgba(255,211,105,0)' },
              ],
            },
          },
          markPoint: {
            symbol: 'circle',
            symbolSize: 10,
            label: { show: false },
            data: [
              {
                name: stage.name,
                coord: [viewIdx, CURVE[viewIdx]],
                itemStyle: { color: stage.color, borderColor: '#fff', borderWidth: 1 },
              },
            ],
          },
          emphasis: { scale: false },
        },
      ],
    }
  }, [viewIdx, stage])

  const ref = useChart(option, [option])

  return (
    <Panel
      className="fade-up"
      idx="LIFE"
      title="题材生命周期曲线"
      sub={`${theme.name} · ${stage.name}`}
    >
      <div className="lc-wrap">
        <div className="chart" ref={ref} style={{ flex: 1 }} />
        <div className="lc-stage-name" style={{ color: stage.color }}>
          {stage.name}
          {focusIdx !== null && focusIdx !== stageIdx && (
            <em className="lc-focus-hint">查看中 · 当前题材处于「{LIFECYCLE_STAGES[stageIdx].name}」</em>
          )}
        </div>
        <div className="lc-desc">{stage.desc}</div>
        <div className="lc-legend">
          {LIFECYCLE_STAGES.map((s, i) => (
            <button
              key={s.name}
              className={`lc-leg${s.name === stage.name ? ' on' : ''}`}
              style={{ color: s.name === stage.name ? s.color : undefined }}
              onClick={() => setFocusIdx(i === stageIdx ? null : i)}
              title={`${s.name} · ${s.desc}`}
            >
              <i style={{ background: s.color }} />
              {s.name.replace('期', '')}
            </button>
          ))}
        </div>
        <div className="lc-tip">点击阶段查看该阶段的市场特征与操作含义</div>
      </div>
    </Panel>
  )
}
