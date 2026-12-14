import { Panel, gapOf } from './shared'
import { THEMES, themeById } from '../data/demo'
import { useApp } from '../store'

export default function AiReport() {
  const report = useApp((s) => s.report)
  const reportMode = useApp((s) => s.reportMode)
  const reportLoading = useApp((s) => s.reportLoading)
  const selectedTheme = useApp((s) => s.selectedTheme)
  const scores = useApp((s) => s.scores)
  const openSheet = useApp((s) => s.openSheet)
  const running = useApp((s) => s.scan.running)

  const theme = themeById(selectedTheme)
  const top3 = [...THEMES].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0)).slice(0, 3)
  const sub = reportLoading ? 'AI ANALYZING' : report ? 'REPORT READY' : running ? 'ANALYZING' : 'STANDBY'

  return (
    <Panel
      title="AI 深度研究报告"
      idx="10"
      sub={sub}
      className="report-panel"
      right={<span className="panel-sub">{theme.name}</span>}
    >
      {reportLoading ? (
        <div className="report-empty">
          <div className="orb">AI</div>
          <div>
            <div className="report-head">
              <span className="kicker">DEEPSEEK · GENERATING</span>
              <i className="line" />
            </div>
            <div style={{ fontSize: 12.5, color: '#cdd8e7', lineHeight: 1.8 }}>
              DeepSeek 正在聚合本轮扫描的题材快照，生成研究结论。首次调用通常需要数秒；
              若网络或额度异常，将自动回退为本地研究模板。
            </div>
          </div>
        </div>
      ) : !report ? (
        <div className="report-empty">
          <div className="orb">AI</div>
          <div>
            <div className="report-head">
              <span className="kicker">AWAITING DEEP SCAN</span>
              <i className="line" />
            </div>
            <div style={{ fontSize: 12.5, color: '#cdd8e7', lineHeight: 1.8 }}>
              点击右上角「启动 AI 深度挖掘」，引擎将遍历 13 个阶段的任务，
              对全市场进行事件解析、题材聚类与预期差排序，并在此生成研究结论。
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="report-head">
            <span className="kicker">{reportMode === 'deepseek' ? 'DEEPSEEK · RESEARCH OUTPUT' : 'LOCAL TEMPLATE · RESEARCH OUTPUT'}</span>
            <i className="line" />
            <span className="panel-sub">预期差 +{gapOf(theme.event, theme.reaction)}</span>
          </div>
          <div className="report-text">{report}</div>

          <div className="report-cols">
            <div className="report-col">
              <h5>核心逻辑</h5>
              <ul className="bullet-list">
                <li>{theme.eventSummary}</li>
                <li>{theme.newInfo}</li>
              </ul>
            </div>
            <div className="report-col">
              <h5>后续催化</h5>
              <ul className="bullet-list">
                {theme.catalysts.slice(0, 3).map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="report-col">
              <h5>风险与证伪</h5>
              <ul className="bullet-list">
                {theme.counter.slice(0, 2).map((c) => (
                  <li key={c}>{c}</li>
                ))}
                {theme.invalidate.slice(0, 1).map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="report-cols" style={{ gridTemplateColumns: '1fr' }}>
            <div className="report-col">
              <h5>关联标的</h5>
              <div className="stock-chips">
                {theme.stocks.map((s) => (
                  <span className="stock-chip" key={s.code}>
                    <b>{s.name}</b>
                    <em>{s.code}</em>
                    <i style={{ color: s.change >= 0 ? 'var(--up)' : 'var(--down)' }}>
                      {s.change >= 0 ? '+' : ''}
                      {s.change.toFixed(2)}%
                    </i>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="clue-grid">
            {top3.map((t, i) => (
              <div
                className="clue-card"
                key={t.id}
                onClick={() => openSheet(t.id)}
                title={`查看 ${t.name} 研究档案`}
              >
                <div className="no">0{i + 1}</div>
                <div>
                  <div className="nm">{t.name}</div>
                  <div className="ds">{t.lifecycle}</div>
                </div>
                <div className="sc">
                  {Math.round(scores[t.id] ?? 0)}
                  <small>SCORE</small>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Panel>
  )
}
