import { LIFECYCLE_STAGES, MARKET, SCAN_STEPS, THEMES, themeById, themeScore } from '../data/demo'
import { useApp } from '../store'
import { gapOf } from './shared'

export default function MarketPulse() {
  const scores = useApp((s) => s.scores)
  const scan = useApp((s) => s.scan)
  const report = useApp((s) => s.report)
  const lockedTheme = useApp((s) => s.lockedTheme)
  const selectedTheme = useApp((s) => s.selectedTheme)
  const openSheet = useApp((s) => s.openSheet)

  const ranked = THEMES.map((t) => ({ t, s: scores[t.id] ?? themeScore(t) })).sort((a, b) => b.s - a.s)
  const focus = themeById(selectedTheme) ?? ranked[0].t
  const focusScore = scores[focus.id] ?? themeScore(focus)
  const focusGap = gapOf(focus.event, focus.reaction)
  const locked = lockedTheme ? themeById(lockedTheme) : null

  const temp = MARKET.sentiment
  const tempLabel = temp >= 75 ? '偏热' : temp >= 50 ? '中性' : '偏冷'
  const seedCount = THEMES.filter((t) => gapOf(t.event, t.reaction) >= 35).length
  const riskCount = THEMES.filter((t) => t.lifecycle === '高位分歧期' || t.lifecycle === '热度退潮期').length

  const stepLabel = SCAN_STEPS[Math.max(0, Math.min(SCAN_STEPS.length - 1, scan.step))]?.label ?? ''
  let verdict: string
  if (scan.running && scan.paused) {
    verdict = `扫描已暂停于「${stepLabel}」。按 Space 或点击暂停标识继续执行。`
  } else if (scan.running) {
    verdict = `AI 正在执行第 ${Math.max(1, scan.step + 1)} / ${SCAN_STEPS.length} 阶段 · ${stepLabel}，任务进度 ${scan.progress}%。`
  } else if (scan.done && report) {
    verdict = report
  } else {
    verdict = `${focus.name}：${focus.headline}　当前事件强度 ${focus.event}，市场反应 ${focus.reaction}，预期差 +${focusGap}。`
  }

  return (
    <section className="pulse fade-up">
      <div className="pulse-left">
        <div className="pulse-eyebrow">市场情绪温度 · MARKET TEMP</div>
        <div className="pulse-temp">
          <b>{temp}</b>
          <span className="temp-badge">{tempLabel}</span>
        </div>
        <div className="temp-bar">
          <i style={{ left: `${temp}%` }} />
        </div>
        <div className="temp-ticks">
          <span>冰点</span>
          <span>中性</span>
          <span>过热</span>
        </div>
      </div>

      <div className="pulse-mid">
        <div className="pulse-kicker">
          <i />
          AI 核心发现 · CORE FINDING
          <span className="pulse-live">
            {scan.running ? (scan.paused ? 'PAUSED' : 'SCANNING') : 'STANDBY'}
          </span>
        </div>
        <p className="verdict">{verdict}</p>
        <div className="scan-stats">
          <div>
            <b>328</b>
            <span>全量概念</span>
          </div>
          <div>
            <b>{THEMES.length}</b>
            <span>深度研判</span>
          </div>
          <div>
            <b className="c-cyan">{seedCount}</b>
            <span>待引爆</span>
          </div>
          <div>
            <b className="c-amber">{riskCount}</b>
            <span>高位风险</span>
          </div>
        </div>
        <div className="pulse-progress">
          <span className="pp-bar">
            <i style={{ width: `${scan.progress}%` }} />
          </span>
          <span className="pp-text">
            {scan.running ? `${scan.paused ? '已暂停' : '扫描中'} · ${scan.progress}%` : scan.done ? '扫描完成 · 报告已生成' : '待命 · 按 Space 启动扫描'}
          </span>
        </div>
      </div>

      <div className="pulse-right">
        <div className={`radar-mini${scan.running ? ' live' : ''}`} aria-hidden>
          <span className="rd a" />
          <span className="rd b" />
          <span className="rd c" />
        </div>
        <button className="pulse-focus" onClick={() => openSheet(focus.id)} title="查看题材详情">
          <span className="pf-name">{focus.name}</span>
          <span className="pf-score">
            {focusScore.toFixed(1)}
            <small>/100</small>
          </span>
          <span className="pf-gap">预期差 +{focusGap}</span>
          <span
            className="pf-life"
            style={{ color: LIFECYCLE_STAGES.find((s) => s.name === focus.lifecycle)?.color }}
          >
            {focus.lifecycle}
          </span>
        </button>
        {locked && <span className="pulse-lock">LOCK · {locked.name}</span>}
      </div>
    </section>
  )
}
