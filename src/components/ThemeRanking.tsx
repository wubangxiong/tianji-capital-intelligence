import { motion, type MotionStyle } from 'framer-motion'
import { LIFECYCLE_STAGES, THEMES, themeHue } from '../data/demo'
import { useApp } from '../store'
import { Panel } from './shared'

const lcColor = (lifecycle: string): string =>
  LIFECYCLE_STAGES.find((s) => s.name === lifecycle)?.color ?? '#8292AB'

export default function ThemeRanking() {
  const scores = useApp((s) => s.scores)
  const lockedTheme = useApp((s) => s.lockedTheme)
  const selectedTheme = useApp((s) => s.selectedTheme)
  const setSelectedTheme = useApp((s) => s.setSelectedTheme)
  const openSheet = useApp((s) => s.openSheet)
  const scan = useApp((s) => s.scan)

  const ranked = THEMES.map((t) => ({ theme: t, score: scores[t.id] ?? 0 })).sort(
    (a, b) => b.score - a.score,
  )

  return (
    <Panel
      className="rank-panel fade-up"
      idx="RANK"
      title="AI 潜在主线研究榜"
      sub="预期差综合评分"
      flush
    >
      <div className="rank-list">
        {ranked.map(({ theme, score }, i) => {
          const locked = lockedTheme === theme.id
          return (
            <motion.div
              key={theme.id}
              layout
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className={`rank-row blk${theme.id === selectedTheme ? ' active' : ''}${locked ? ' locked' : ''}`}
              style={{ '--h': themeHue(theme.id), '--i': Math.min(i, 8) } as unknown as MotionStyle}
              onClick={() => setSelectedTheme(theme.id)}
            >
              <div className="rank-no">{String(i + 1).padStart(2, '0')}</div>
              <div className="rank-main">
                <div className="rank-line1">
                  <span className="rank-name">{theme.name}</span>
                  <span className="rank-code">{theme.code}</span>
                  <span className="life-chip" style={{ color: lcColor(theme.lifecycle) }}>
                    {theme.lifecycle}
                  </span>
                </div>
                <div className="rank-line2">
                  <span className="rank-bar">
                    <span className="rank-bar-fill" style={{ width: `${score}%` }} />
                  </span>
                  <span className="rank-score">
                    {score.toFixed(1)}
                    <small>/100</small>
                  </span>
                </div>
              </div>
              {locked && <span className="lock-tag">LOCK</span>}
              <button
                className="rank-more"
                title="查看 AI 题材详情"
                onClick={(e) => {
                  e.stopPropagation()
                  openSheet(theme.id)
                }}
              >
                详情
              </button>
            </motion.div>
          )
        })}
      </div>
      <div className="rank-foot">
        <span>{scan.running ? `评分缓动重排中 · ${scan.progress}%` : '评分稳定 · 8 支题材'}</span>
        <span>F1 事件 · F5 反应 · F8 风险</span>
      </div>
    </Panel>
  )
}
