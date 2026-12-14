import { create } from 'zustand'
import {
  NEWS,
  SCAN_NEWS,
  SCAN_STEPS,
  THEMES,
  themeScore,
  type NewsItem,
} from './data/demo'
import { dsKey } from './services/dsKey'
import { requestReportFromDeepSeek } from './services/deepseek'

export type View =
  | 'home'
  | 'intel'
  | 'radar'
  | 'gap'
  | 'chain'
  | 'heat'
  | 'kline'
  | 'strategy'
  | 'backtest'

export interface LogLine {
  id: number
  time: string
  text: string
  tone?: 'gold' | 'cyan' | 'muted' | 'up'
}

export interface ScanState {
  running: boolean
  step: number
  progress: number
  done: boolean
  paused: boolean
}

export type ReportMode = 'deepseek' | 'template'

interface AppState {
  view: View
  setView: (v: View) => void

  selectedTheme: string
  setSelectedTheme: (id: string) => void

  news: NewsItem[]
  logs: LogLine[]
  scores: Record<string, number>
  lockedTheme: string | null
  report: string
  reportMode: ReportMode
  reportLoading: boolean
  scan: ScanState
  startScan: () => void
  togglePause: () => void

  sheetTheme: string | null
  openSheet: (id: string) => void
  closeSheet: () => void

  newsId: string | null
  openNews: (id: string) => void
  closeNews: () => void

  searchOpen: boolean
  openSearch: () => void
  closeSearch: () => void

  directorOpen: boolean
  vertical: boolean
  hideUI: boolean
  openDirector: () => void
  closeDirector: () => void
  toggleVertical: () => void
  toggleHideUI: () => void
}

const clock = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(
    d.getSeconds(),
  ).padStart(2, '0')}`
}

let logSeq = 100
const makeLog = (text: string, tone: LogLine['tone'] = 'muted'): LogLine => ({
  id: ++logSeq,
  time: clock(),
  text,
  tone,
})

const initialScores: Record<string, number> = {}
THEMES.forEach((t) => {
  initialScores[t.id] = themeScore(t)
})

let timer: ReturnType<typeof setTimeout> | null = null

/** 未配置 Key 或 AI 调用失败时的本地研究模板（非 AI 生成） */
function buildLocalReport(scores: Record<string, number>): string {
  const top = [...THEMES].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0)).slice(0, 3)
  const [first, second, third] = top.map((t) => t.name)
  return `消息强度持续上升，但市场价格反应仍处于较低水平。${first}、${second}、${third}构成当前预期差最显著的三条线索；其中${first}的事件强度与价格反应差异最明显，具备持续跟踪价值，但需等待后续催化与订单层面的进一步验证。（本地模板生成 · 非 AI）`
}

export const useApp = create<AppState>((set, get) => ({
  view: 'home',
  setView: (v) => set({ view: v }),

  selectedTheme: 'solid',
  setSelectedTheme: (id) => set({ selectedTheme: id }),

  news: NEWS,
  logs: [
    makeLog('boot 情报终端初始化完成，加载 8 个功能模块', 'gold'),
    makeLog('demo.dataset 载入固定种子模拟数据 20 条', 'muted'),
    makeLog('engine.ready DeepSeek 分析引擎待命中', 'cyan'),
  ],
  scores: initialScores,
  lockedTheme: null,
  report: '',
  reportMode: 'template',
  reportLoading: false,
  scan: { running: false, step: -1, progress: 0, done: false, paused: false },

  startScan: () => {
    if (timer) clearTimeout(timer)
    const { scores } = get()
    const depressed: Record<string, number> = {}
    THEMES.forEach((t) => {
      const offset = [7, 5, 4, 6, 3, 2, 4, 3][THEMES.indexOf(t)] ?? 4
      depressed[t.id] = Math.max(10, Math.round((scores[t.id] - offset) * 10) / 10)
    })

    set({
      scan: { running: true, step: -1, progress: 2, done: false, paused: false },
      news: NEWS,
      scores: depressed,
      lockedTheme: null,
      report: '',
      reportMode: 'template',
      reportLoading: false,
      logs: [makeLog('scan.start 启动 AI 全市场深度扫描', 'gold'), makeLog('scan.queue 建立 13 阶段任务队列', 'cyan')],
    })

    const tick = (i: number) => {
      if (get().scan.paused) {
        timer = setTimeout(() => tick(i), 200)
        return
      }
      if (i >= SCAN_STEPS.length) {
        const key = dsKey()
        const scoresNow = get().scores
        set((s) => ({
          scan: { running: false, step: SCAN_STEPS.length - 1, progress: 100, done: true, paused: false },
          reportLoading: Boolean(key),
          logs: [
            ...s.logs,
            key
              ? makeLog('report.request 调用 DeepSeek 生成研究报告…', 'cyan')
              : makeLog('report.local 未配置 Key · 使用本地研究模板', 'muted'),
          ].slice(-80),
        }))

        if (!key) {
          set((s) => ({
            report: buildLocalReport(scoresNow),
            reportMode: 'template',
            reportLoading: false,
            logs: [
              ...s.logs,
              makeLog('report.ready 研究报告已生成（本地模板）· 3 条高价值研究线索', 'gold'),
              makeLog('scan.done 全市场深度扫描完成，用时 6.8s（模拟）', 'up'),
            ].slice(-80),
          }))
          return
        }

        void requestReportFromDeepSeek({ scores: scoresNow, focusId: 'solid' })
          .then((res) => {
            set((s) => ({
              report: res.text,
              reportMode: 'deepseek',
              reportLoading: false,
              logs: [
                ...s.logs,
                makeLog(`report.ready DeepSeek 研究报告已生成 · ${res.meta.latencyMs}ms`, 'gold'),
                makeLog('scan.done 全市场深度扫描完成，用时 6.8s（模拟）', 'up'),
              ].slice(-80),
            }))
          })
          .catch((err: unknown) => {
            const reason = err instanceof Error ? err.message : '未知错误'
            set((s) => ({
              report: buildLocalReport(get().scores),
              reportMode: 'template',
              reportLoading: false,
              logs: [
                ...s.logs,
                makeLog(`report.fallback DeepSeek 调用失败，已回退本地模板：${reason.slice(0, 90)}`, 'gold'),
                makeLog('scan.done 全市场深度扫描完成，用时 6.8s（模拟）', 'up'),
              ].slice(-80),
            }))
          })
        return
      }

      const step = SCAN_STEPS[i]
      const p = Math.min(99, Math.round(((i + 1) / SCAN_STEPS.length) * 100))
      const newScores: Record<string, number> = {}
      const progress = Math.min(1, (i + 1) / SCAN_STEPS.length)
      const eased = 1 - Math.pow(1 - progress, 2)
      THEMES.forEach((t) => {
        const final = themeScore(t)
        const start = depressed[t.id]
        newScores[t.id] = Math.round((start + (final - start) * eased) * 10) / 10
      })

      set((s) => ({
        scan: { running: true, step: i, progress: p, done: false, paused: false },
        scores: newScores,
        news: i >= 6 && i - 6 < SCAN_NEWS.length ? [SCAN_NEWS[i - 6], ...s.news] : s.news,
        lockedTheme: i >= 9 ? 'solid' : null,
        selectedTheme: i === 9 ? 'solid' : s.selectedTheme,
        logs: [
          ...s.logs,
          makeLog(`${step.log}`, i >= 6 ? 'cyan' : 'muted'),
          ...(i === 9 ? [makeLog('radar.lock 高价值题材锁定：固态电池 · 预期差 +64', 'gold')] : []),
        ].slice(-80),
      }))

      timer = setTimeout(() => tick(i + 1), i === 12 ? 900 : 460)
    }

    timer = setTimeout(() => tick(0), 700)
  },

  togglePause: () => {
    const s = get()
    if (!s.scan.running) return
    set({
      scan: { ...s.scan, paused: !s.scan.paused },
      logs: [
        ...s.logs,
        makeLog(s.scan.paused ? 'scan.resume 扫描任务继续执行' : 'scan.pause 扫描任务已暂停', 'gold'),
      ].slice(-80),
    })
  },

  sheetTheme: null,
  openSheet: (id) => set({ sheetTheme: id, selectedTheme: id }),
  closeSheet: () => set({ sheetTheme: null }),

  newsId: null,
  openNews: (id) => {
    const item = get().news.find((n) => n.id === id)
    set({ newsId: id, selectedTheme: item?.themeId ?? get().selectedTheme })
  },
  closeNews: () => set({ newsId: null }),

  searchOpen: false,
  openSearch: () => set({ searchOpen: true }),
  closeSearch: () => set({ searchOpen: false }),

  directorOpen: false,
  vertical: false,
  hideUI: false,
  openDirector: () => set({ directorOpen: true, hideUI: false }),
  closeDirector: () => set({ directorOpen: false }),
  toggleVertical: () => set((s) => ({ vertical: !s.vertical })),
  toggleHideUI: () => set((s) => ({ hideUI: !s.hideUI })),
}))
