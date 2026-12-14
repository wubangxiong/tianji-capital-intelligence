import { useEffect } from 'react'
import { LIFECYCLE_STAGES, themeById, themeScore } from '../data/demo'
import { useApp } from '../store'
import { gapOf } from './shared'

const IMPACT_TEXT: Record<string, string> = {
  利好: '对相关题材构成正向催化，需观察价格是否已提前反应。',
  中性: '信息本身不构成方向性催化，主要影响事件的时间节奏。',
  风险: '对相关题材构成负向扰动，需下调评分并检查证伪条件。',
}

const IMPACT_CLASS: Record<string, string> = { 利好: 'bull', 中性: 'neu', 风险: 'risk' }

export default function IntelModal() {
  const newsId = useApp((s) => s.newsId)
  const closeNews = useApp((s) => s.closeNews)
  const news = useApp((s) => s.news)
  const scores = useApp((s) => s.scores)
  const openSheet = useApp((s) => s.openSheet)
  const setView = useApp((s) => s.setView)

  useEffect(() => {
    if (!newsId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeNews()
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [newsId, closeNews])

  if (!newsId) return null
  const item = news.find((n) => n.id === newsId)
  if (!item) return null

  const theme = themeById(item.themeId)
  const score = scores[theme.id] ?? themeScore(theme)
  const gap = gapOf(theme.event, theme.reaction)
  const lc = LIFECYCLE_STAGES.find((s) => s.name === theme.lifecycle)

  const go = (view: 'kline' | 'chain') => {
    setView(view)
    closeNews()
  }

  return (
    <div className="modal-mask" onClick={closeNews}>
      <div className="intel-modal" onClick={(e) => e.stopPropagation()}>
        <header className="im-head">
          <div className="im-head-main">
            <span className="dr-kicker">INTEL.DOSSIER · {item.source}</span>
            <h2>{item.title}</h2>
            <div className="im-meta">
              <span className="im-time">{item.time}</span>
              <span className={`tag im-tag ${IMPACT_CLASS[item.impact]}`}>{item.tag}</span>
              <span className={`impact ${IMPACT_CLASS[item.impact]}`}>{item.impact}</span>
              {item.fresh && <span className="im-fresh">首次出现</span>}
            </div>
          </div>
          <button className="dr-close" onClick={closeNews} title="关闭 (Esc)">
            ✕
          </button>
        </header>

        <div className="im-body">
          <div className="im-importance">
            <span>信息重要性</span>
            <span className="im-meter">
              <i style={{ width: `${item.importance}%` }} />
            </span>
            <b>{item.importance}</b>
          </div>

          <section className="im-sec">
            <div className="im-sec-title">情报原文</div>
            <p className="im-text">{item.content}</p>
          </section>

          <section className="im-sec im-ai">
            <div className="im-sec-title">
              AI 解读 <em>DeepSeek</em>
            </div>
            <p className="im-text">
              该信息指向「{theme.name}」，事件强度 <b className="c-gold">{theme.event}</b>，市场反应{' '}
              <b className="c-cyan">{theme.reaction}</b>，预期差{' '}
              <b className={gap >= 0 ? 'c-gold' : 'c-down'}>
                {gap > 0 ? '+' : ''}
                {gap}
              </b>
              。{IMPACT_TEXT[item.impact]}
            </p>
            <p className="im-text dim">{theme.research}</p>
          </section>

          <section className="im-sec">
            <div className="im-sec-title">关联题材速览</div>
            <button
              className="im-theme"
              onClick={() => {
                openSheet(theme.id)
                closeNews()
              }}
              title="打开题材研究档案"
            >
              <span className="im-theme-name">{theme.name}</span>
              <span className="im-theme-code">{theme.code}</span>
              <span className="life-chip" style={{ color: lc?.color }}>
                {theme.lifecycle}
              </span>
              <span className="im-theme-stats">
                <i className="c-gold">{score.toFixed(1)} 评分</i>
                <i className="c-cyan">
                  差额 {gap > 0 ? '+' : ''}
                  {gap}
                </i>
              </span>
              <span className="im-theme-go">档案 →</span>
            </button>
            <div className="im-stocks">
              {theme.stocks.slice(0, 3).map((s) => (
                <span className="im-stock" key={s.code}>
                  <b>{s.name}</b>
                  <em>{s.code}</em>
                  <i className={s.change >= 0 ? 'up' : 'down'}>
                    {s.change >= 0 ? '+' : ''}
                    {s.change.toFixed(2)}%
                  </i>
                </span>
              ))}
            </div>
          </section>
        </div>

        <footer className="im-foot">
          <button className="dr-btn" onClick={() => go('kline')}>
            查看价格反应
          </button>
          <button className="dr-btn" onClick={() => go('chain')}>
            产业链推演
          </button>
          <button className="dr-btn ghost" onClick={closeNews}>
            关闭 Esc
          </button>
        </footer>
      </div>
    </div>
  )
}
