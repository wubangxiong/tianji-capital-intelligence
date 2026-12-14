import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import type { EChartsOption } from 'echarts'
import { EVENTS, THEMES, makeCandles, themeById, type Candle } from '../data/demo'
import { buildProfitModel } from '../data/profit'
import { useApp } from '../store'
import { Panel, pct, useChart } from './shared'

const MA_COLORS = ['#FFD369', '#00E5FF', '#A855F7', '#8292AB']
const MA_LIST = [5, 10, 20, 60]

export default function KLineChart({ tall = false }: { tall?: boolean }) {
  const selectedTheme = useApp((s) => s.selectedTheme)
  const theme = themeById(selectedTheme)
  const seed = 1100 + Math.max(0, THEMES.findIndex((t) => t.id === selectedTheme)) * 37

  const [candles, setCandles] = useState<Candle[]>(() => makeCandles(seed))
  const [maOn, setMaOn] = useState<Record<number, boolean>>({ 5: true, 10: true, 20: true, 60: false })
  const [showEvents, setShowEvents] = useState(true)
  const [live, setLive] = useState(true)
  const [tickSeq, setTickSeq] = useState(0)

  useEffect(() => {
    setCandles(makeCandles(seed))
  }, [seed])

  /* 盘中模拟：每 900ms 推送一个 tick，实时改写最后一根 K 线 */
  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => {
      setCandles((prev) => {
        if (!prev.length) return prev
        const next = prev.slice()
        const last = next[next.length - 1]
        const drift = (Math.random() - 0.47) * 0.0045
        const close = +(last.close * (1 + drift)).toFixed(2)
        next[next.length - 1] = {
          ...last,
          close,
          high: Math.max(last.high, close),
          low: Math.min(last.low, close),
          volume: last.volume + Math.round(90 + Math.random() * 420),
        }
        return next
      })
      setTickSeq((n) => n + 1)
    }, 900)
    return () => clearInterval(timer)
  }, [live])

  const pm = useMemo(() => buildProfitModel(theme), [theme])

  const option = useMemo<EChartsOption>(() => {
    const dates = candles.map((c) => c.date)
    const kdata = candles.map((c) => [c.open, c.close, c.low, c.high])
    const vols = candles.map((c) => ({
      value: c.volume,
      itemStyle: { color: c.close >= c.open ? 'rgba(255,54,92,0.5)' : 'rgba(0,217,157,0.45)' },
    }))
    const ma = (n: number) =>
      candles.map((_, i) => {
        if (i < n - 1) return null
        let sum = 0
        for (let j = i - n + 1; j <= i; j++) sum += candles[j].close
        return +(sum / n).toFixed(2)
      })
    const dateSet = new Set(dates)

    return {
      animationDuration: 600,
      animationDurationUpdate: 240,
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Bahnschrift, Microsoft YaHei, sans-serif' },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
        backgroundColor: 'rgba(6,12,21,0.96)',
        borderColor: 'rgba(255,211,105,0.3)',
        textStyle: { color: '#cdd8e7', fontSize: 10 },
      },
      grid: [
        { left: 46, right: 14, top: 14, height: tall ? '62%' : '58%' },
        { left: 46, right: 14, top: tall ? '78%' : '74%', height: tall ? '15%' : '15%' },
      ],
      xAxis: [
        {
          type: 'category',
          data: dates,
          axisLine: { lineStyle: { color: 'rgba(120,150,190,0.2)' } },
          axisTick: { show: false },
          axisLabel: { color: '#6f7f96', fontSize: 9, formatter: (v: string) => v.slice(5) },
          splitLine: { show: false },
        },
        {
          type: 'category',
          gridIndex: 1,
          data: dates,
          axisLine: { lineStyle: { color: 'rgba(120,150,190,0.2)' } },
          axisTick: { show: false },
          axisLabel: { show: false },
        },
      ],
      yAxis: [
        {
          scale: true,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: '#6f7f96', fontSize: 9 },
          splitLine: { lineStyle: { color: 'rgba(120,150,190,0.07)' } },
        },
        {
          scale: true,
          gridIndex: 1,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { show: false },
          splitLine: { show: false },
        },
      ],
      dataZoom: [{ type: 'inside', xAxisIndex: [0, 1], start: 30, end: 100 }],
      series: [
        {
          name: 'K 线',
          type: 'candlestick',
          data: kdata,
          itemStyle: {
            color: '#FF365C',
            color0: '#00D99D',
            borderColor: '#FF365C',
            borderColor0: '#00D99D',
          },
          markLine: {
            symbol: 'none',
            silent: true,
            lineStyle: { type: 'dashed', color: 'rgba(255,211,105,0.38)' },
            label: {
              color: '#FFD369',
              fontSize: 9,
              formatter: (p: { name?: string }) => p.name ?? '',
            },
            data: [
              ...(showEvents
                ? EVENTS.filter((e) => dateSet.has(e.date)).map((e) => ({ xAxis: e.date, name: e.label }))
                : []),
              {
                yAxis: pm.target,
                name: `目标 ${pm.target.toFixed(2)}`,
                lineStyle: { color: 'rgba(255,54,92,0.62)', type: 'dashed', width: 1.2 },
                label: { color: '#FF365C', position: 'insideEndTop', fontWeight: 600 },
              },
              {
                yAxis: pm.current,
                name: `现价 ${pm.current.toFixed(2)}`,
                lineStyle: { color: 'rgba(255,211,105,0.55)', type: 'solid', width: 1 },
                label: { color: '#FFD369', position: 'insideStartTop' },
              },
              {
                yAxis: pm.stop,
                name: `止损 ${pm.stop.toFixed(2)}`,
                lineStyle: { color: 'rgba(0,217,157,0.62)', type: 'dashed', width: 1.2 },
                label: { color: '#00D99D', position: 'insideEndBottom', fontWeight: 600 },
              },
            ],
          },
          markArea: {
            silent: true,
            data: [
              [
                { yAxis: pm.current, itemStyle: { color: 'rgba(255,54,92,0.055)' } },
                { yAxis: pm.target },
              ],
              [
                { yAxis: pm.stop, itemStyle: { color: 'rgba(0,217,157,0.05)' } },
                { yAxis: pm.current },
              ],
            ],
          },
        },
        ...MA_LIST.map((n, i) => ({
          name: `MA${n}`,
          type: 'line' as const,
          data: maOn[n] ? ma(n) : [],
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 1, color: MA_COLORS[i] },
          emphasis: { disabled: true },
        })),
        {
          name: '成交量',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: vols,
        },
      ],
    }
  }, [candles, tall, maOn, showEvents, pm])

  const ref = useChart(option, [option], false)
  const last = candles[candles.length - 1]
  const prev = candles[candles.length - 2]
  const dayChange = ((last.close - prev.close) / prev.close) * 100
  const dayUp = last.close >= prev.close

  const stats = useMemo(() => {
    const closes = candles.map((c) => c.close)
    const first = closes[0]
    const lastC = closes[closes.length - 1]
    const base20 = closes[Math.max(0, closes.length - 21)]
    const rets = closes.slice(1).map((c, i) => c / closes[i] - 1)
    const mean = rets.reduce((a, b) => a + b, 0) / Math.max(1, rets.length)
    const vol =
      Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, rets.length)) *
      Math.sqrt(250) *
      100
    let peak = closes[0]
    let mdd = 0
    closes.forEach((c) => {
      if (c > peak) peak = c
      const dd = (c - peak) / peak
      if (dd < mdd) mdd = dd
    })
    const vols = candles.map((c) => c.volume)
    const v5 = vols.slice(-5).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(5, vols.length))
    const v20 = vols.slice(-20).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(20, vols.length))
    return {
      range: ((lastC - first) / first) * 100,
      chg20: ((lastC - base20) / base20) * 100,
      vol,
      mdd: mdd * 100,
      vr: v20 ? v5 / v20 : 1,
    }
  }, [candles])

  return (
    <Panel
      className="chart-panel fade-up"
      idx="KLINE"
      title="动态 K 线与成交量"
      sub={
        <>
          {theme.name} · {last.date} · 现价
          <span key={tickSeq} className={`kl-now num ${dayUp ? 'up' : 'down'}`}>
            {last.close.toFixed(2)}
          </span>
          <span className={`num ${dayUp ? 'up' : 'down'}`}>{pct(dayChange)}</span>
        </>
      }
      right={
        <div className="kl-tools">
          {MA_LIST.map((n, i) => (
            <button
              key={n}
              className={`kl-tool${maOn[n] ? ' on' : ''}`}
              style={{ '--c': MA_COLORS[i] } as CSSProperties}
              onClick={() => setMaOn((m) => ({ ...m, [n]: !m[n] }))}
              title={`切换 MA${n}`}
            >
              MA{n}
            </button>
          ))}
          <button
            className={`kl-tool${showEvents ? ' on' : ''}`}
            onClick={() => setShowEvents((v) => !v)}
            title="切换事件标注"
          >
            事件
          </button>
          <button
            className={`kl-tool kl-live${live ? ' on' : ''}`}
            onClick={() => setLive((v) => !v)}
            title="暂停 / 恢复盘中模拟"
          >
            <i />
            {live ? 'LIVE' : '暂停'}
          </button>
        </div>
      }
    >
      <div className="kl-wrap">
        <div className="chart" ref={ref} />
        <div className="kl-stats">
          <span>
            <em>区间涨幅</em>
            <b className={stats.range >= 0 ? 'up' : 'down'}>{pct(stats.range, 1)}</b>
          </span>
          <span>
            <em>20 日涨幅</em>
            <b className={stats.chg20 >= 0 ? 'up' : 'down'}>{pct(stats.chg20, 1)}</b>
          </span>
          <span>
            <em>年化波动</em>
            <b>{stats.vol.toFixed(1)}%</b>
          </span>
          <span>
            <em>最大回撤</em>
            <b className="down">{stats.mdd.toFixed(1)}%</b>
          </span>
          <span>
            <em>量能比 5/20</em>
            <b className={stats.vr >= 1 ? 'up' : 'down'}>{stats.vr.toFixed(2)}</b>
          </span>
        </div>
      </div>
    </Panel>
  )
}
