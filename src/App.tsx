import { useCallback, useEffect, useState } from 'react'
import { useApp, type View } from './store'
import TopBar from './components/TopBar'
import IndexTicker from './components/IndexTicker'
import NewsFeed from './components/NewsFeed'
import ScanRadar from './components/ScanRadar'
import ThemeRanking from './components/ThemeRanking'
import GapBars from './components/GapBars'
import QuadrantScatter from './components/QuadrantScatter'
import KLineChart from './components/KLineChart'
import LifecycleCurve from './components/LifecycleCurve'
import HeatMap from './components/HeatMap'
import ChainGraph from './components/ChainGraph'
import MarketPulse from './components/MarketPulse'
import ThemeDrawer from './components/ThemeDrawer'
import IntelModal from './components/IntelModal'
import SearchPalette from './components/SearchPalette'
import ProfitReport from './components/ProfitReport'
import AiReport from './components/AiReport'
import StrategyLab from './components/StrategyLab'
import BacktestPanel from './components/BacktestPanel'
import LogConsole from './components/LogConsole'
import DirectorMode from './components/DirectorMode'
import KeyModal from './components/KeyModal'
import ProModal from './components/ProModal'

/** 专业量化弹窗只自动弹一次（同一会话内） */
const PRO_SEEN_KEY = 'tj_pro_seen'

function PageHead({ kicker, title, sub }: { kicker: string; title: string; sub: string }) {
  return (
    <div className="page-hd fade-up">
      <div>
        <div className="page-kicker">{kicker}</div>
        <div className="page-title">{title}</div>
      </div>
      <span className="page-sub">{sub}</span>
      <span className="spacer" />
      <span className="page-sub">DEMO · 固定种子模拟数据</span>
    </div>
  )
}

function HomeView() {
  return (
    <div className="home">
      <MarketPulse />
      <div className="hero-grid">
        <NewsFeed />
        <ScanRadar />
        <ThemeRanking />
      </div>
      <div className="tri-grid">
        <GapBars />
        <KLineChart />
        <LifecycleCurve />
      </div>
      <div className="split-grid">
        <ChainGraph />
        <AiReport />
      </div>
    </div>
  )
}

function renderView(view: View) {
  switch (view) {
    case 'home':
      return <HomeView />
    case 'intel':
      return (
        <div className="page">
          <PageHead kicker="INTELLIGENCE STREAM" title="新闻情报中心" sub="政策 / 产业 / 公司 / 海外 / 研报 五源聚合" />
          <div className="split-grid wide-left">
            <div style={{ display: 'flex', height: 680 }}>
              <NewsFeed />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <GapBars />
              <AiReport />
            </div>
          </div>
        </div>
      )
    case 'radar':
      return (
        <div className="page">
          <PageHead kicker="AI SCAN RADAR" title="AI 动态扫描雷达" sub="13 阶段任务 · 进度与运行日志严格同步" />
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: 14, height: 620 }}>
            <ScanRadar />
            <ThemeRanking />
          </div>
        </div>
      )
    case 'gap':
      return (
        <div className="page">
          <PageHead kicker="EXPECTATION GAP" title="市场预期差指数" sub="AI 事件强度 − 市场反应指数" />
          <QuadrantScatter />
          <div className="split-grid wide-left">
            <GapBars />
            <LifecycleCurve />
          </div>
          <div style={{ display: 'flex', height: 460 }}>
            <KLineChart />
          </div>
        </div>
      )
    case 'chain':
      return (
        <div className="page">
          <PageHead kicker="INDUSTRY CHAIN" title="产业链粒子关系图" sub="直接 / 间接 / 风险 三类证据链推演" />
          <ChainGraph />
        </div>
      )
    case 'heat':
      return (
        <div className="page">
          <PageHead kicker="HEAT MAP" title="题材热点地图" sub="面积与颜色代表题材热度与生命周期阶段" />
          <div className="split-grid wide-left">
            <HeatMap />
            <div style={{ display: 'flex', height: 560 }}>
              <ThemeRanking />
            </div>
          </div>
        </div>
      )
    case 'kline':
      return (
        <div className="page">
          <PageHead kicker="PRICE ACTION" title="动态 K 线与成交量" sub="120 交易日 · 关键事件标注 · 预期空间测算" />
          <div className="kline-report-grid">
            <div style={{ display: 'flex', height: 600 }}>
              <KLineChart tall />
            </div>
            <ProfitReport />
          </div>
        </div>
      )
    case 'strategy':
      return (
        <div className="page">
          <PageHead kicker="STRATEGY LAB" title="AI 策略生成" sub="八大评分因子驱动的规则输出" />
          <StrategyLab />
        </div>
      )
    case 'backtest':
      return (
        <div className="page">
          <PageHead kicker="BACKTEST" title="策略回测验证" sub="260 交易日 · 固定种子模拟净值" />
          <BacktestPanel />
        </div>
      )
    default:
      return <HomeView />
  }
}

export default function App() {
  const view = useApp((s) => s.view)
  const hideUI = useApp((s) => s.hideUI)
  const directorOpen = useApp((s) => s.directorOpen)
  const sheetTheme = useApp((s) => s.sheetTheme)
  const searchOpen = useApp((s) => s.searchOpen)

  const [keyOpen, setKeyOpen] = useState(false)
  const [proOpen, setProOpen] = useState(false)

  const openKey = useCallback(() => setKeyOpen(true), [])
  const closeKey = useCallback(() => setKeyOpen(false), [])
  const openPro = useCallback(() => setProOpen(true), [])
  const closePro = useCallback(() => {
    setProOpen(false)
    try {
      window.sessionStorage.setItem(PRO_SEEN_KEY, '1')
    } catch {
      /* 忽略：浏览器禁用本地存储时无需处理 */
    }
  }, [])

  useEffect(() => {
    let seen = false
    try {
      seen = window.sessionStorage.getItem(PRO_SEEN_KEY) === '1'
    } catch {
      seen = false
    }
    if (seen) return
    const timer = window.setTimeout(() => {
      setProOpen(true)
      try {
        window.sessionStorage.setItem(PRO_SEEN_KEY, '1')
      } catch {
        /* 忽略：浏览器禁用本地存储时无需处理 */
      }
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const s = useApp.getState()
      const k = e.key
      const lowerKey = k.toLowerCase()

      if ((e.ctrlKey || e.metaKey) && lowerKey === 'k') {
        e.preventDefault()
        s.openSearch()
        return
      }
      if (k === 'Escape') {
        if (s.searchOpen) s.closeSearch()
        if (s.sheetTheme) s.closeSheet()
        if (s.directorOpen) s.closeDirector()
        return
      }
      if (k === '/') {
        e.preventDefault()
        s.openSearch()
        return
      }
      if (k === ' ' || k === 'Spacebar') {
        e.preventDefault()
        if (s.scan.running) s.togglePause()
        else s.startScan()
        return
      }
      if (k >= '1' && k <= '6') {
        const order: View[] = ['intel', 'radar', 'gap', 'chain', 'kline', 'backtest']
        s.setView(order[Number(k) - 1])
        return
      }
      const lower = k.toLowerCase()
      if (lower === 'f') {
        if (document.fullscreenElement) {
          void document.exitFullscreen()
        } else {
          const el = document.documentElement
          if (el.requestFullscreen) el.requestFullscreen().catch(() => {})
        }
        return
      }
      if (lower === 'd') {
        s.openDirector()
        return
      }
      if (lower === 'v') {
        if (!s.vertical) s.toggleVertical()
        s.openDirector()
        return
      }
      if (lower === 'h') s.toggleHideUI()
      if (lower === 'r') {
        s.setView('home')
        s.setSelectedTheme('solid')
        s.startScan()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <div className="app-bg" aria-hidden>
        <div className="grid" />
        <div className="vignette" />
        <div className="scanlines" />
        <div className="top-glow" />
      </div>
      <div className={`app${hideUI ? ' hide-ui' : ''}`}>
        <TopBar onOpenKey={openKey} onOpenPro={openPro} />
        <IndexTicker />
        <main className={`app-main${hideUI ? ' hide-ui' : ''}`}>{renderView(view)}</main>
        <LogConsole />
        {sheetTheme && <ThemeDrawer />}
        <IntelModal />
        {searchOpen && <SearchPalette />}
        {directorOpen && <DirectorMode />}
        <KeyModal open={keyOpen} onClose={closeKey} />
        <ProModal open={proOpen} onClose={closePro} />
        {hideUI && (
          <div className="hide-note">H 恢复界面 · F 全屏 · D 全景演绎 · Space 启动/暂停扫描</div>
        )}
      </div>
    </>
  )
}
