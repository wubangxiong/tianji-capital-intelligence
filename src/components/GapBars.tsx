import { THEMES, themeById } from '../data/demo'
import { useApp } from '../store'
import { Panel, gapOf } from './shared'

export default function GapBars() {
  const selectedTheme = useApp((s) => s.selectedTheme)
  const openSheet = useApp((s) => s.openSheet)
  const theme = themeById(selectedTheme)
  const gap = gapOf(theme.event, theme.reaction)

  const others = THEMES.filter((t) => t.id !== theme.id)
    .map((t) => ({ id: t.id, name: t.name, gap: gapOf(t.event, t.reaction) }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 5)

  return (
    <Panel
      className="fade-up"
      idx="GAP"
      title="AI 预期差双能量柱"
      sub="事件强度 − 市场反应"
    >
      <div className="gap-body">
        <div className="gap-head">
          <b>市场预期差指数</b>
          <span>
            {theme.name} · {theme.code}
          </span>
        </div>
        <div className="gap-bars">
          <div className="gap-col">
            <div className="gap-track">
              <div className="gap-fill gold" style={{ height: `${theme.event}%` }} />
            </div>
            <div className="gap-col-label">AI 事件强度</div>
            <div className="gap-col-val gold num">{theme.event}</div>
          </div>
          <div className="gap-mid">
            <div className="gap-big">
              {gap > 0 ? '+' : ''}
              {gap}
            </div>
            <div className="gap-mid-label">EXPECTATION GAP</div>
          </div>
          <div className="gap-col">
            <div className="gap-track">
              <div className="gap-fill cyan" style={{ height: `${theme.reaction}%` }} />
            </div>
            <div className="gap-col-label">市场反应指数</div>
            <div className="gap-col-val cyan num">{theme.reaction}</div>
          </div>
        </div>
        <div className="gap-mini">
          {others.map((o) => (
            <div
              className="gap-mini-row"
              key={o.id}
              onClick={() => openSheet(o.id)}
              title={`查看 ${o.name} 研究档案`}
            >
              <span className="gap-mini-name">{o.name}</span>
              <span className="gap-mini-bar">
                <i style={{ width: `${Math.min(100, Math.abs(o.gap))}%` }} />
              </span>
              <span className="gap-mini-val">
                {o.gap > 0 ? '+' : ''}
                {o.gap}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}
