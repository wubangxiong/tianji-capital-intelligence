import { useMemo } from 'react'
import { LIFECYCLE_STAGES, makeCandles, themeById, themeScore } from '../data/demo'
import { buildProfitModel, themeSeed } from '../data/profit'
import { useApp } from '../store'
import { Panel, pct } from './shared'

export default function ProfitReport() {
  const selectedTheme = useApp((s) => s.selectedTheme)
  const openSheet = useApp((s) => s.openSheet)
  const setView = useApp((s) => s.setView)
  const theme = themeById(selectedTheme)

  const model = useMemo(() => buildProfitModel(theme), [theme])
  const lastDate = useMemo(() => {
    const candles = makeCandles(themeSeed(theme.id))
    return candles[candles.length - 1].date
  }, [theme])

  const stageColor = LIFECYCLE_STAGES.find((s) => s.name === theme.lifecycle)?.color ?? '#8292AB'
  const score = themeScore(theme)

  const flags: string[] = []
  if (theme.lifecycle === '高位分歧期' || theme.lifecycle === '市场高潮期' || theme.lifecycle === '热度退潮期') {
    flags.push(`当前处于${theme.lifecycle}，情绪与拥挤度偏高，目标空间已按阶段折价处理。`)
  }
  if (!model.trendUp) {
    flags.push('现价未站上 MA20 且 MA20 低于 MA60，趋势尚未确认，右侧信号出现前不宜重仓。')
  }
  if (theme.reaction >= 55) {
    flags.push(`市场反应指数 ${theme.reaction}，价格已部分兑现，剩余空间可能低于模型测算。`)
  }
  if (model.vol >= 32) {
    flags.push(`年化波动 ${model.vol.toFixed(1)}%，波动偏大，建议将仓位控制在测算上限之下。`)
  }
  theme.counter.slice(0, 2).forEach((c) => flags.push(c))

  /* 期望分布的参考刻度（-风险 … +乐观） */
  const spanMax = Math.max(model.riskPct * 1.1, model.scenarios[0].ret)
  const spanMin = -model.riskPct * 1.1

  return (
    <Panel
      className="profit-panel"
      idx="PROFIT"
      title="AI 预期空间测算"
      sub={`${theme.name} · ${lastDate}`}
    >
      <div className="profit-report">
        <div className="pr-hero">
          <div>
            <span className="pr-kicker">模型预期空间</span>
            <b className="pr-big up">{pct(model.upside, 1)}</b>
          </div>
          <div className="pr-hero-side">
            <span>
              下行风险<em className="down">-{model.riskPct.toFixed(1)}%</em>
            </span>
            <span>
              盈亏比<em className="c-gold">{model.rr.toFixed(2)} : 1</em>
            </span>
            <span>
              估算胜率<em>{model.winRate.toFixed(0)}%</em>
            </span>
          </div>
        </div>

        <div className="pr-levels">
          <div className="pr-level stop">
            <em>止损位</em>
            <b>{model.stop.toFixed(2)}</b>
            <small>-{model.riskPct.toFixed(1)}%</small>
          </div>
          <div className="pr-level now">
            <em>现价</em>
            <b>{model.current.toFixed(2)}</b>
            <small>{model.trendUp ? 'MA 多头排列' : 'MA 趋势待确认'}</small>
          </div>
          <div className="pr-level target">
            <em>目标位</em>
            <b>{model.target.toFixed(2)}</b>
            <small>+{model.upside.toFixed(1)}%</small>
          </div>
        </div>

        <div className="pr-metrics">
          <div>
            <em>单笔期望</em>
            <b className={model.ev >= 0 ? 'up' : 'down'}>{pct(model.ev, 1)}</b>
          </div>
          <div>
            <em>建议仓位上限</em>
            <b>{model.position.toFixed(0)}%</b>
          </div>
          <div>
            <em>ATR 波幅</em>
            <b>{model.atrPct.toFixed(1)}%</b>
          </div>
          <div>
            <em>年化波动</em>
            <b>{model.vol.toFixed(1)}%</b>
          </div>
          <div>
            <em>60 日前高</em>
            <b>{model.hi60.toFixed(2)}</b>
          </div>
          <div>
            <em>60 日前低</em>
            <b>{model.lo60.toFixed(2)}</b>
          </div>
        </div>

        <div className="pr-sec">
          <div className="pr-sec-title">
            三情景推演
            <span className="pr-sec-tag">{model.scenarios.length} 档 · 概率合计 100%</span>
          </div>
          <div className="pr-scenarios">
            {model.scenarios.map((s) => {
              const w = Math.min(100, Math.max(2, ((s.ret - spanMin) / (spanMax - spanMin)) * 100))
              return (
                <div className={`pr-scenario ${s.key}`} key={s.key}>
                  <div className="pr-sc-head">
                    <span className="pr-sc-label">{s.label}</span>
                    <span className="pr-sc-prob">{s.prob}%</span>
                  </div>
                  <div className="pr-sc-track">
                    <span className="pr-sc-fill" style={{ width: `${w}%` }} />
                  </div>
                  <div className="pr-sc-foot">
                    <b className={s.ret >= 0 ? 'up' : 'down'}>{s.ret >= 0 ? '+' : ''}{s.ret.toFixed(1)}%</b>
                    <span>目标价 {s.price.toFixed(2)}</span>
                  </div>
                  <div className="pr-sc-note">{s.note}</div>
                </div>
              )
            })}
          </div>
          <div className="pr-sc-axis">
            <span className="down">止损 {model.stop.toFixed(2)}</span>
            <span>分布参考</span>
            <span className="up">乐观 {model.scenarios[0].price.toFixed(2)}</span>
          </div>
        </div>

        <div className="pr-sec">
          <div className="pr-sec-title">测算依据</div>
          <ul className="pr-list">
            <li>
              预期差 <b className="c-gold">+{model.gap}</b>（事件 {theme.event} − 反应 {theme.reaction}），综合评分{' '}
              <b>{score.toFixed(1)}</b>。
            </li>
            <li>
              目标空间按预期差、产业确定性、催化剂强度加权，并按
              <span style={{ color: stageColor }}>{theme.lifecycle}</span>阶段修正。
            </li>
            <li>
              止损距离参考 14 日 ATR（{model.atrPct.toFixed(1)}%）与风险因子 {theme.risk}，对应盈亏比{' '}
              {model.rr.toFixed(2)}:1。
            </li>
            <li>
              现价 {model.current.toFixed(2)}，MA20 {model.ma20.toFixed(2)}，MA60 {model.ma60.toFixed(2)}，
              {model.trendUp ? '价量结构偏多。' : '均线结构尚未走顺。'}
            </li>
          </ul>
        </div>

        <div className="pr-sec">
          <div className="pr-sec-title">风险提示</div>
          <ul className="pr-list risk">
            {flags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="pr-sec">
          <div className="pr-sec-title">AI 结论</div>
          <p className="pr-text">
            「{theme.name}」处于{theme.lifecycle}，事件强度 {theme.event} 而市场反应仅 {theme.reaction}，
            预期差仍有 {model.gap} 分。技术面模型给出目标位 {model.target.toFixed(2)}、止损位{' '}
            {model.stop.toFixed(2)}，盈亏比 {model.rr.toFixed(1)}:1；结合波动率与因子评分，估算胜率约{' '}
            {model.winRate.toFixed(0)}%，单笔期望收益 {pct(model.ev, 1)}。若后续催化剂落地且价格放量突破 60
            日高点 {model.hi60.toFixed(2)}，可视为逻辑验证信号；若跌破止损位，则按证伪处理。
          </p>
        </div>

        <div className="pr-actions">
          <button className="pr-btn" onClick={() => openSheet(theme.id)}>
            打开题材研究档案
          </button>
          <button className="pr-btn ghost" onClick={() => setView('chain')}>
            产业链验证
          </button>
        </div>

        <div className="pr-note">
          DEMO 模拟测算 · 基于固定种子 K 线与八因子评分，不构成任何投资建议
        </div>
      </div>
    </Panel>
  )
}
