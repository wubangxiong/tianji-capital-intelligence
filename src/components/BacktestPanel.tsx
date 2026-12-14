import { useMemo, useState } from 'react'
import type { EChartsOption } from 'echarts'
import { Panel, useChart, pct } from './shared'
import { BACKTEST_METRICS, makeBacktest, type Trade } from '../data/demo'

const tradeNote = (t: Trade): string => {
  if (t.pnl >= 12) return '主升段持有，题材催化与趋势共振，属于策略的标准盈利样本。'
  if (t.pnl > 0) return '小幅盈利，催化兑现节奏偏慢，按规则在周期末止盈即可。'
  if (t.pnl > -6) return '小幅回撤，接近止损阈值，需检查是否触发逻辑证伪条件。'
  return '明显亏损，属于证伪或系统性回撤样本，应复盘入场时的预期差是否失真。'
}

export default function BacktestPanel() {
  const data = useMemo(() => makeBacktest(), [])
  const [activeTrade, setActiveTrade] = useState<number | null>(data.trades[0]?.id ?? null)
  const trade = data.trades.find((t) => t.id === activeTrade) ?? null

  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 900,
      grid: { left: 42, right: 14, top: 16, bottom: 22 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(9,17,29,0.94)',
        borderColor: 'rgba(255,211,105,0.25)',
        textStyle: { color: '#cdd8e7', fontSize: 11 },
        valueFormatter: (v) => `${Number(v).toFixed(2)}%`,
      },
      legend: {
        right: 8,
        top: 0,
        itemWidth: 10,
        itemHeight: 6,
        textStyle: { color: '#8292ab', fontSize: 9 },
        data: ['策略净值', '基准指数'],
      },
      xAxis: {
        type: 'category',
        data: data.dates,
        boundaryGap: false,
        axisLine: { lineStyle: { color: 'rgba(120,150,190,0.2)' } },
        axisLabel: { color: '#6b7c94', fontSize: 9, interval: 40 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#6b7c94', fontSize: 9, formatter: '{value}%' },
        splitLine: { lineStyle: { color: 'rgba(120,150,190,0.08)' } },
      },
      series: [
        {
          name: '策略净值',
          type: 'line',
          data: data.equity,
          showSymbol: false,
          smooth: 0.2,
          lineStyle: { width: 1.6, color: '#FFD369' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255,211,105,0.26)' },
                { offset: 1, color: 'rgba(255,211,105,0)' },
              ],
            },
          },
        },
        {
          name: '基准指数',
          type: 'line',
          data: data.bench,
          showSymbol: false,
          smooth: 0.2,
          lineStyle: { width: 1.1, color: '#00E5FF', type: 'dashed' },
        },
      ],
    }
  }, [data])

  const boxRef = useChart(option, [option])

  return (
    <>
      <div className="bt-top">
        <Panel title="策略净值曲线" idx="08-A" sub="260 交易日 · 模拟" bodyClassName="flush" className="chart-panel">
          <div ref={boxRef} className="chart" style={{ height: 236 }} />
        </Panel>

        <Panel title="核心回测指标" idx="08-B" sub="METRICS">
          <div className="metric-grid">
            {BACKTEST_METRICS.map((m, i) => (
              <div className="metric-card" key={m.label} style={{ animationDelay: `${i * 50}ms` }}>
                <div className="metric-label">{m.label}</div>
                <div className={`metric-value ${m.tone}`}>
                  {m.value}
                  <small>{m.suffix}</small>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="split-grid" style={{ marginTop: 14 }}>
        <Panel title="月度收益分布" idx="08-C" sub="MONTHLY">
          <div className="month-grid">
            {data.monthly.map((m) => {
              const up = m.value >= 0
              return (
                <div
                  className="month-cell"
                  key={m.month}
                  style={{
                    background: `rgba(${up ? '255,54,92' : '0,217,157'},${Math.min(
                      0.28,
                      Math.abs(m.value) / 24 + 0.04,
                    )})`,
                  }}
                >
                  <div className="m">{m.month}</div>
                  <div className="v" style={{ color: up ? 'var(--up)' : 'var(--down)' }}>
                    {pct(m.value, 1)}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="strat-note">红涨绿跌为 A 股习惯；月度数据由固定种子生成，用于演示分布形态。</div>
        </Panel>

        <Panel title="历史交易明细" idx="08-D" sub={`${data.trades.length} TRADES`}>
          <table className="trade-table">
            <thead>
              <tr>
                <th>#</th>
                <th>标的</th>
                <th>代码</th>
                <th>入场</th>
                <th>出场</th>
                <th>持有</th>
                <th style={{ textAlign: 'right' }}>收益</th>
              </tr>
            </thead>
            <tbody>
              {data.trades.map((t) => {
                const up = t.pnl >= 0
                return (
                  <tr
                    key={t.id}
                    className={`trade-row${t.id === activeTrade ? ' active' : ''}`}
                    onClick={() => setActiveTrade(t.id)}
                    title="点击查看交易复盘"
                  >
                    <td className="n" style={{ color: '#6b7c94' }}>{t.id}</td>
                    <td style={{ color: '#e2e9f4' }}>{t.name}</td>
                    <td className="n" style={{ color: '#8292ab' }}>{t.code}</td>
                    <td>{t.entry.slice(5)}</td>
                    <td>{t.exit.slice(5)}</td>
                    <td>{t.days}d</td>
                    <td className="n" style={{ textAlign: 'right', color: up ? 'var(--up)' : 'var(--down)' }}>
                      {pct(t.pnl, 2)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {trade && (
            <div className="trade-detail">
              <div className="td-head">
                <b>
                  #{trade.id} {trade.name}
                  <em>{trade.code}</em>
                </b>
                <span className={trade.pnl >= 0 ? 'up' : 'down'}>{pct(trade.pnl, 2)}</span>
              </div>
              <div className="td-stats">
                <span>
                  持有 <b>{trade.days}d</b>
                </span>
                <span>
                  日均 <b>{pct(trade.pnl / Math.max(1, trade.days), 2)}</b>
                </span>
                <span>
                  {trade.entry.slice(5)} 入场 · {trade.exit.slice(5)} 出场
                </span>
              </div>
              <p className="td-note">{tradeNote(trade)}</p>
            </div>
          )}
        </Panel>
      </div>
    </>
  )
}
