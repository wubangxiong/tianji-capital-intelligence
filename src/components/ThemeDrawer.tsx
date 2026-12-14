import { useEffect } from 'react'
import { LIFECYCLE_STAGES, NEWS, themeById, themeScore } from '../data/demo'
import { useApp } from '../store'
import { gapOf, pct, toneClass } from './shared'

type FactorKey =
  | 'event'
  | 'freshness'
  | 'certainty'
  | 'catalyst'
  | 'reaction'
  | 'heatGrowth'
  | 'participation'
  | 'risk'

const FACTOR_ROWS: { name: string; key: FactorKey; reverse?: boolean }[] = [
  { name: '事件影响力', key: 'event' },
  { name: '信息新鲜度', key: 'freshness' },
  { name: '产业确定性', key: 'certainty' },
  { name: '后续催化剂', key: 'catalyst' },
  { name: '价格反应不足', key: 'reaction', reverse: true },
  { name: '热度增速', key: 'heatGrowth' },
  { name: '市场参与度', key: 'participation' },
  { name: '风险修正', key: 'risk', reverse: true },
]

export default function ThemeDrawer() {
  const id = useApp((s) => s.sheetTheme)
  const closeSheet = useApp((s) => s.closeSheet)
  const scores = useApp((s) => s.scores)
  const setView = useApp((s) => s.setView)

  useEffect(() => {
    if (!id) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSheet()
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [id, closeSheet])

  if (!id) return null
  const theme = themeById(id)
  if (!theme) return null

  const score = scores[theme.id] ?? themeScore(theme)
  const gap = gapOf(theme.event, theme.reaction)
  const lc = LIFECYCLE_STAGES.find((s) => s.name === theme.lifecycle)
  const related = NEWS.filter((n) => theme.newsIds.includes(n.id))

  return (
    <div className="drawer-mask" onClick={closeSheet}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <header className="dr-head">
          <div className="dr-head-main">
            <span className="dr-kicker">THEME RESEARCH · {theme.code}</span>
            <h2>{theme.name}</h2>
            <span className="life-chip" style={{ color: lc?.color }}>
              {theme.lifecycle}
            </span>
          </div>
          <button className="dr-close" onClick={closeSheet} title="关闭 (Esc)">
            ✕
          </button>
        </header>

        <div className="dr-score-row">
          <div className="dr-score">
            <b>{score.toFixed(1)}</b>
            <small>综合评分</small>
          </div>
          <div className="dr-gap">
            <b>+{gap}</b>
            <small>预期差</small>
          </div>
          <div className="dr-chip">
            <b>{theme.event}</b>
            <small>事件强度</small>
          </div>
          <div className="dr-chip">
            <b>{theme.reaction}</b>
            <small>市场反应</small>
          </div>
        </div>

        <div className="dr-body">
          <section className="dr-sec">
            <div className="dr-sec-title">八因子拆解</div>
            <div className="dr-factors">
              {FACTOR_ROWS.map((f, i) => {
                const raw = Number(theme[f.key])
                const eff = f.reverse ? 100 - raw : raw
                return (
                  <div className="dr-factor" key={f.name}>
                    <span className="drf-name">
                      {f.name}
                      {f.reverse && <em>反向</em>}
                    </span>
                    <span className="drf-bar">
                      <i
                        style={{
                          width: `${eff}%`,
                          transitionDelay: `${i * 35}ms`,
                          background: eff >= 70 ? 'var(--gold)' : eff >= 45 ? 'var(--cyan)' : '#B3223C',
                        }}
                      />
                    </span>
                    <span className="drf-val">{eff}</span>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="dr-sec">
            <div className="dr-sec-title">事件与新增信息</div>
            <p className="dr-text">{theme.eventSummary}</p>
            <p className="dr-text dim">{theme.newInfo}</p>
          </section>

          <section className="dr-sec">
            <div className="dr-sec-title">产业链环节</div>
            <div className="dr-tags">
              {theme.sectors.map((s) => (
                <span className="dr-tag" key={s}>
                  {s}
                </span>
              ))}
            </div>
            <div className="dr-tags dim">
              {theme.indirect.map((s) => (
                <span className="dr-tag" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </section>

          <section className="dr-sec">
            <div className="dr-sec-title">关联标的</div>
            <div className="dr-stocks">
              {theme.stocks.map((s) => (
                <div className="dr-stock" key={s.code}>
                  <span className="st-name">{s.name}</span>
                  <code>{s.code}</code>
                  <i className={`num ${toneClass(s.change)}`}>{pct(s.change, 2)}</i>
                  <small>{s.note}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="dr-sec">
            <div className="dr-sec-title">后续催化剂</div>
            <ul className="dr-list">
              {theme.catalysts.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>

          <section className="dr-sec dr-cols">
            <div>
              <div className="dr-sec-title">风险与反向证据</div>
              <ul className="dr-list risk">
                {theme.counter.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="dr-sec-title">证伪条件</div>
              <ul className="dr-list">
                {theme.invalidate.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="dr-sec">
            <div className="dr-sec-title">AI 研究结论</div>
            <p className="dr-text">{theme.research}</p>
          </section>

          {related.length > 0 && (
            <section className="dr-sec">
              <div className="dr-sec-title">关联情报 · {related.length} 条</div>
              <ul className="dr-news">
                {related.map((n) => (
                  <li key={n.id}>
                    <span>{n.time}</span>
                    {n.title}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <footer className="dr-foot">
          <button
            className="dr-btn"
            onClick={() => {
              setView('kline')
              closeSheet()
            }}
          >
            查看 K 线结构
          </button>
          <button
            className="dr-btn"
            onClick={() => {
              setView('chain')
              closeSheet()
            }}
          >
            产业链推演
          </button>
          <button className="dr-btn ghost" onClick={closeSheet}>
            关闭 Esc
          </button>
        </footer>
      </aside>
    </div>
  )
}
