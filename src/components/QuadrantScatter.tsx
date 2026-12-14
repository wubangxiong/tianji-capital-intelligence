import { useEffect } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { THEMES, themeScore } from '../data/demo'
import { useApp } from '../store'
import { Panel, gapOf, useChart } from './shared'

const QUAD = {
  attack: '#FFD369', // 主攻：热度与差额共振
  seed: '#00E5FF', // 待引爆：资金先至、价格未至
  high: '#FF365C', // 高位：已充分消化
  watch: '#6B7688', // 观察
} as const

const quadOf = (heat: number, gap: number): keyof typeof QUAD => {
  if (gap >= 0) return heat >= 50 ? 'attack' : 'seed'
  return heat >= 50 ? 'high' : 'watch'
}

export default function QuadrantScatter() {
  const scores = useApp((s) => s.scores)
  const selectedTheme = useApp((s) => s.selectedTheme)
  const openSheet = useApp((s) => s.openSheet)

  const points = THEMES.map((t) => {
    const gap = gapOf(t.event, t.reaction)
    const heat = t.participation
    const key = quadOf(heat, gap)
    return {
      id: t.id,
      name: t.name,
      value: [heat, gap],
      itemStyle: { color: QUAD[key] },
      symbolSize: 11 + (scores[t.id] ?? themeScore(t)) / 9,
    }
  })

  const option: EChartsOption = {
    grid: { left: 46, right: 20, top: 22, bottom: 34 },
    tooltip: {
      backgroundColor: 'rgba(9,17,29,0.94)',
      borderColor: 'rgba(255,211,105,0.35)',
      textStyle: { color: '#E8EDF5', fontSize: 12 },
      formatter: (p: unknown) => {
        const d = (p as { data?: { name?: string; value?: [number, number] } }).data
        if (!d?.value) return ''
        const [heat, gap] = d.value
        const tag = gap >= 0 ? (heat >= 50 ? '主攻 · 共振' : '待引爆') : heat >= 50 ? '高位 · 已消化' : '观察'
        return `<b style="color:#FFD369">${d.name}</b><br/>热度 ${heat} · 预期差 ${gap > 0 ? '+' : ''}${gap}<br/><span style="color:#8292AB">${tag}</span>`
      },
    },
    xAxis: {
      type: 'value',
      min: 0,
      max: 100,
      name: '热度',
      nameTextStyle: { color: '#8292AB', fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(130,146,171,0.35)' } },
      axisLabel: { color: '#8292AB', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(130,146,171,0.1)' } },
    },
    yAxis: {
      type: 'value',
      min: -60,
      max: 60,
      name: '预期差',
      nameTextStyle: { color: '#8292AB', fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(130,146,171,0.35)' } },
      axisLabel: { color: '#8292AB', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(130,146,171,0.1)' } },
    },
    series: [
      {
        type: 'scatter',
        data: points,
        label: {
          show: true,
          position: 'right',
          color: '#c8d3e3',
          fontSize: 10,
          formatter: (p: unknown) => (p as { data?: { name?: string } }).data?.name ?? '',
        },
        emphasis: { scale: 1.5, label: { color: '#FFD369', fontWeight: 'bold' } },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: 'rgba(130,146,171,0.4)', type: 'dashed', width: 1 },
          label: { show: false },
          data: [{ xAxis: 50 }, { yAxis: 0 }],
        },
      },
    ],
  }

  const boxRef = useChart(option, [scores, selectedTheme])

  useEffect(() => {
    const chart = boxRef.current ? echarts.getInstanceByDom(boxRef.current) : null
    if (!chart) return
    const onClick = (p: unknown) => {
      const id = (p as { data?: { id?: string } }).data?.id
      if (id) openSheet(id)
    }
    chart.on('click', onClick)
    return () => {
      chart.off('click', onClick)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Panel
      className="fade-up quad-panel"
      idx="QUAD"
      title="热点 × 差额 四象限"
      sub="横轴热度 · 纵轴预期差"
    >
      <div className="quad-wrap">
        <div className="quad-chart" ref={boxRef} />
        <div className="quad-note">
          <span>
            <i style={{ background: QUAD.attack }} />
            主攻 · 热度与差额共振
          </span>
          <span>
            <i style={{ background: QUAD.seed }} />
            待引爆 · 资金先至、价格未至
          </span>
          <span>
            <i style={{ background: QUAD.high }} />
            高位 · 已充分消化
          </span>
          <span>
            <i style={{ background: QUAD.watch }} />
            观察
          </span>
        </div>
      </div>
    </Panel>
  )
}
