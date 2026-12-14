// ============================================================
// 预期空间测算模型 — 固定种子 K 线 + 八因子评分 + 生命周期修正
// 与 K 线图共用同一 seed，保证图上价格与报告数字严格一致
// 所有结果均为 DEMO 模拟，不构成任何投资建议
// ============================================================
import { THEMES, makeCandles, type Lifecycle, type Theme } from './demo'

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length)

/** 生命周期对空间与胜率的修正：越靠后越保守 */
const STAGE_ADJ: Record<Lifecycle, { space: number; win: number }> = {
  信息萌芽期: { space: 0.9, win: -2 },
  逻辑形成期: { space: 1, win: 0 },
  资金试探期: { space: 0.97, win: 1 },
  初期发酵期: { space: 1.05, win: 2 },
  加速扩散期: { space: 1.08, win: 0 },
  市场高潮期: { space: 0.8, win: -6 },
  高位分歧期: { space: 0.66, win: -10 },
  热度退潮期: { space: 0.45, win: -16 },
  阶段不确定: { space: 0.7, win: -8 },
}

export interface ProfitScenario {
  key: 'bull' | 'base' | 'bear'
  label: string
  price: number
  ret: number
  prob: number
  note: string
}

export interface ProfitModel {
  /** 与 K 线图一致的种子 */
  seed: number
  current: number
  ma20: number
  ma60: number
  hi60: number
  lo60: number
  atrPct: number
  vol: number
  gap: number
  upside: number
  riskPct: number
  rr: number
  winRate: number
  ev: number
  position: number
  target: number
  stop: number
  trendUp: boolean
  /** 三档情景推演：乐观 / 基准 / 悲观 */
  scenarios: ProfitScenario[]
}

export const themeSeed = (themeId: string): number =>
  1100 + Math.max(0, THEMES.findIndex((t) => t.id === themeId)) * 37

export function buildProfitModel(theme: Theme): ProfitModel {
  const seed = themeSeed(theme.id)
  const candles = makeCandles(seed)
  const closes = candles.map((c) => c.close)
  const current = closes[closes.length - 1]

  /* 14 日 ATR：真实波幅均值 */
  const trs: number[] = []
  for (let i = candles.length - 14; i < candles.length; i++) {
    const c = candles[i]
    const pc = candles[i - 1]?.close ?? c.open
    trs.push(Math.max(c.high - c.low, Math.abs(c.high - pc), Math.abs(c.low - pc)))
  }
  const atr = avg(trs)
  const atrPct = (atr / current) * 100

  const ma20 = avg(closes.slice(-20))
  const ma60 = avg(closes.slice(-60))
  const recent = candles.slice(-60)
  const hi60 = Math.max(...recent.map((c) => c.high))
  const lo60 = Math.min(...recent.map((c) => c.low))

  /* 年化波动率 */
  const rets = closes.slice(1).map((c, i) => c / closes[i] - 1)
  const mean = avg(rets)
  const vol = Math.sqrt(avg(rets.map((r) => (r - mean) ** 2))) * Math.sqrt(250) * 100

  const gap = Math.round(theme.event - theme.reaction)
  const stage = STAGE_ADJ[theme.lifecycle]

  /* 目标空间：预期差 / 确定性 / 反应不足 / 催化剂加权，再按阶段折价 */
  const upside = clamp(
    (gap * 0.24 + theme.certainty * 0.1 + (100 - theme.reaction) * 0.06 + theme.catalyst * 0.05) * stage.space,
    5,
    38,
  )
  /* 止损距离：ATR 与风险因子共同决定 */
  const riskPct = clamp(atrPct * 1.6 + theme.risk * 0.055, 3, 15)
  const rr = upside / riskPct
  const winRate = clamp(
    50 + (theme.event - theme.reaction) * 0.18 + (theme.certainty - 70) * 0.3 - (theme.risk - 40) * 0.45 + stage.win,
    32,
    78,
  )
  /* 标准期望值：胜率 × 盈利 − 败率 × 亏损 */
  const ev = (winRate / 100) * upside - (1 - winRate / 100) * riskPct
  /* 建议仓位：按单笔风险预算反推 */
  const position = clamp(100 / riskPct, 8, 40)

  const target = current * (1 + upside / 100)
  const stop = current * (1 - riskPct / 100)
  const trendUp = current > ma20 && ma20 > ma60

  const bullRet = clamp(Math.max(upside * 1.5, (hi60 / current - 1) * 100 + atrPct * 1.2), upside + 3, 55)
  const bullProb = Math.round(winRate * 0.35)
  const baseProb = Math.max(0, Math.round(winRate) - bullProb)
  const bearProb = 100 - bullProb - baseProb

  const scenarios: ProfitScenario[] = [
    {
      key: 'bull',
      label: '乐观情景',
      price: current * (1 + bullRet / 100),
      ret: bullRet,
      prob: bullProb,
      note: '催化剂超预期 · 放量突破 60 日高点',
    },
    {
      key: 'base',
      label: '基准情景',
      price: target,
      ret: upside,
      prob: baseProb,
      note: '预期差按当前节奏修复 · 至模型目标位',
    },
    {
      key: 'bear',
      label: '悲观情景',
      price: stop,
      ret: -riskPct,
      prob: bearProb,
      note: '逻辑证伪或情绪退潮 · 触发止损离场',
    },
  ]

  return {
    seed,
    current,
    ma20,
    ma60,
    hi60,
    lo60,
    atrPct,
    vol,
    gap,
    upside,
    riskPct,
    rr,
    winRate,
    ev,
    position,
    target,
    stop,
    trendUp,
    scenarios,
  }
}
