import { useEffect, useState } from 'react'
import { useApp, type View } from '../store'
import { useDsKey } from '../services/dsKey'

const NAV: { key: View; no: string; label: string; hint: string }[] = [
  { key: 'home', no: '01', label: '情报首页', hint: '总览' },
  { key: 'intel', no: '02', label: '新闻情报', hint: '信息流' },
  { key: 'radar', no: '03', label: '扫描雷达', hint: 'AI 扫描' },
  { key: 'gap', no: '04', label: '预期差', hint: '双能量柱' },
  { key: 'chain', no: '05', label: '产业链', hint: '关系推演' },
  { key: 'heat', no: '06', label: '热点地图', hint: '题材热力' },
  { key: 'kline', no: '07', label: 'K 线分析', hint: '价量结构' },
  { key: 'strategy', no: '08', label: 'AI 策略', hint: '规则生成' },
  { key: 'backtest', no: '09', label: '策略回测', hint: '净值验证' },
]

const KEY_HINT: Partial<Record<View, string>> = {
  intel: '1',
  radar: '2',
  gap: '3',
  chain: '4',
  kline: '5',
  backtest: '6',
}

interface Props {
  onOpenKey: () => void
  onOpenPro: () => void
}

export default function TopBar({ onOpenKey, onOpenPro }: Props) {
  const usageKey = useDsKey()
  const view = useApp((s) => s.view)
  const setView = useApp((s) => s.setView)
  const startScan = useApp((s) => s.startScan)
  const scan = useApp((s) => s.scan)
  const openDirector = useApp((s) => s.openDirector)
  const toggleHideUI = useApp((s) => s.toggleHideUI)
  const openSearch = useApp((s) => s.openSearch)
  const news = useApp((s) => s.news)
  const [now, setNow] = useState(() => new Date())
  const [full, setFull] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const on = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const toggleFull = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    const el = document.documentElement
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {})
  }

  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="brand-mark">机</div>
          <div className="brand-text">
            <div className="brand-cn">
              天机<small>CAPITAL INTELLIGENCE</small>
            </div>
            <div className="brand-en">DEEPSEEK · AI MARKET INTELLIGENCE</div>
          </div>
        </div>

        <span className={`engine-status${usageKey ? '' : ' off'}`} title={usageKey ? '已配置本机 Key，深度挖掘将直连 DeepSeek' : '未配置 Key，使用本地研究模板'}>
          <i className="dot" />
          {usageKey ? 'DEEPSEEK 引擎在线' : '本地模板引擎'}
        </span>
        <span className="demo-badge">DEMO 演示模式</span>
        <span className="src-pill">
          <i className="dot ok" />
          行情源 · 模拟
        </span>
        <span className="src-pill">
          <i className="dot cyan" />
          新闻源 · {news.length} 条
        </span>

        <div className="topbar-right">
          <button className="search-trigger" onClick={openSearch} title="全局搜索（Ctrl K / /）">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <span>搜索情报</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            className={`hd-link${usageKey ? ' ok' : ''}`}
            type="button"
            onClick={onOpenKey}
            title={usageKey ? 'DeepSeek Key 已配置（仅存本机）' : '配置你自己的 DeepSeek API Key'}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
              <circle cx="8" cy="15" r="4" />
              <path d="m11 12 9-9M17 3l4 4M15 5l3 3" />
            </svg>
            <span>{usageKey ? 'API ✓' : 'API'}</span>
          </button>
          <button className="hd-link gold" type="button" onClick={onOpenPro} title="专业量化 · 扫码交流">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
              <path d="M3 8l4 3 5-6 5 6 4-3-2 11H5L3 8Z" />
            </svg>
            <span>专业量化</span>
          </button>
          <div className="clock">
            <b>
              {hh}:{mm}:{ss}
            </b>
            <span>2026-12-13 · 演示日</span>
          </div>
          <button className={`icon-btn${full ? ' on' : ''}`} title="全屏 (F)" onClick={toggleFull}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              {full ? (
                <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
              ) : (
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              )}
            </svg>
          </button>
          <button className="icon-btn" title="全景演绎模式 (D)" onClick={openDirector}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="3" y="5" width="18" height="14" />
              <path d="M3 9h18M8 5v4M16 5v4" />
            </svg>
          </button>
          <button className="icon-btn" title="隐藏界面 (H)" onClick={toggleHideUI}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
              <circle cx="12" cy="12" r="2.6" />
            </svg>
          </button>
          <button className="cta-btn" onClick={startScan} disabled={scan.running}>
            {scan.running ? (
              <>
                <span className="pulse" />
                扫描中
                <span className="cta-progress">{scan.progress}%</span>
              </>
            ) : (
              '启动 AI 深度挖掘'
            )}
          </button>
        </div>
      </div>

      <nav className="nav">
        <div className="nav-tabs">
          {NAV.map((n, i) => (
            <button
              key={n.key}
              className={`nav-tab${view === n.key ? ' active' : ''}`}
              onClick={() => setView(n.key)}
              title={`${n.label} · ${n.hint}${KEY_HINT[n.key] ? `（快捷键 ${KEY_HINT[n.key]}）` : ''}`}
            >
              <em>{n.no}</em>
              {n.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  )
}
