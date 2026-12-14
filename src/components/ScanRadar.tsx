import { useEffect, useRef } from 'react'
import { LIFECYCLE_STAGES, THEMES } from '../data/demo'
import { useApp } from '../store'
import { Panel } from './shared'

const colorOf = (lifecycle: string): string =>
  LIFECYCLE_STAGES.find((s) => s.name === lifecycle)?.color ?? '#8292AB'

interface Bubble {
  id: string
  name: string
  x: number
  y: number
  r: number
  color: string
  score: number
}

export default function ScanRadar() {
  const scores = useApp((s) => s.scores)
  const lockedTheme = useApp((s) => s.lockedTheme)
  const selectedTheme = useApp((s) => s.selectedTheme)
  const scan = useApp((s) => s.scan)
  const openSheet = useApp((s) => s.openSheet)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bubblesRef = useRef<Bubble[]>([])
  const hoverRef = useRef<string | null>(null)
  const stateRef = useRef({ scores, lockedTheme, selectedTheme, scan })
  stateRef.current = { scores, lockedTheme, selectedTheme, scan }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let cx = 0
    let cy = 0
    let scale = 1
    let raf = 0
    const start = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cx = w / 2
      cy = h / 2 + 4
      scale = Math.min(w, h) / 2 - 40
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const draw = (now: number) => {
      const st = stateRef.current
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, w, h)

      // 同心圆与十字准线
      ctx.lineWidth = 1
      for (const f of [0.34, 0.58, 0.82, 1]) {
        ctx.beginPath()
        ctx.strokeStyle = f === 1 ? 'rgba(0,229,255,0.16)' : 'rgba(0,229,255,0.075)'
        ctx.arc(cx, cy, scale * f, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.setLineDash([3, 6])
      ctx.strokeStyle = 'rgba(120,150,190,0.14)'
      ctx.beginPath()
      ctx.moveTo(cx - scale, cy)
      ctx.lineTo(cx + scale, cy)
      ctx.moveTo(cx, cy - scale)
      ctx.lineTo(cx, cy + scale)
      ctx.stroke()
      ctx.setLineDash([])

      // 旋转扫描扇区
      const sweep = t * (st.scan.running ? 3.1 : 1.05)
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale)
      grad.addColorStop(0, 'rgba(0,229,255,0)')
      grad.addColorStop(0.55, 'rgba(0,229,255,0.045)')
      grad.addColorStop(1, 'rgba(0,229,255,0.16)')
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, scale, sweep - 0.62, sweep)
      ctx.closePath()
      ctx.fillStyle = grad
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(sweep) * scale, cy + Math.sin(sweep) * scale)
      ctx.strokeStyle = 'rgba(0,229,255,0.55)'
      ctx.stroke()

      // 背景噪点回波
      for (let i = 0; i < 14; i++) {
        const a = i * 2.399 + t * 0.12
        const d = scale * (0.36 + ((i * 29) % 58) / 100)
        const px = cx + Math.cos(a) * d
        const py = cy + Math.sin(a) * d
        const alpha = 0.12 + 0.12 * Math.sin(t * 2 + i)
        ctx.beginPath()
        ctx.fillStyle = `rgba(0,229,255,${alpha})`
        ctx.arc(px, py, 1.6, 0, Math.PI * 2)
        ctx.fill()
      }

      // 题材光点
      const bubbles: Bubble[] = THEMES.map((theme, i) => {
        const score = st.scores[theme.id] ?? 0
        const angle = i * 2.399 + t * 0.055
        const dist = scale * (0.3 + 0.52 * (1 - score / 100))
        const x = cx + Math.cos(angle) * dist
        const y = cy + Math.sin(angle) * dist
        return {
          id: theme.id,
          name: theme.name,
          x,
          y,
          r: 7 + score / 11,
          color: colorOf(theme.lifecycle),
          score,
        }
      })
      bubblesRef.current = bubbles

      for (const b of bubbles) {
        const selected = b.id === st.selectedTheme
        const hovered = b.id === hoverRef.current
        const locked = b.id === st.lockedTheme

        if (locked) {
          const pulse = (Math.sin(t * 2.6) + 1) / 2
          ctx.beginPath()
          ctx.strokeStyle = `rgba(255,211,105,${0.25 + pulse * 0.5})`
          ctx.lineWidth = 1.2
          ctx.arc(b.x, b.y, b.r + 8 + pulse * 9, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.fillStyle = b.color
        ctx.shadowColor = b.color
        ctx.shadowBlur = locked ? 22 : 12
        ctx.globalAlpha = 0.92
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.globalAlpha = 1

        if (selected || hovered) {
          ctx.beginPath()
          ctx.strokeStyle = selected ? '#FFD369' : 'rgba(255,255,255,0.7)'
          ctx.lineWidth = 1.2
          ctx.arc(b.x, b.y, b.r + 4, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.font = '600 9.5px "Microsoft YaHei", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'
        ctx.fillStyle = locked ? '#FFD369' : 'rgba(233,240,250,0.88)'
        ctx.fillText(b.name, b.x, b.y + b.r + 5)
        ctx.font = '600 8.5px Bahnschrift, sans-serif'
        ctx.fillStyle = 'rgba(130,146,171,0.9)'
        ctx.fillText(b.score.toFixed(1), b.x, b.y + b.r + 18)
      }

      // 中心标识
      ctx.beginPath()
      ctx.fillStyle = st.scan.running ? 'rgba(255,211,105,0.95)' : 'rgba(0,229,255,0.7)'
      ctx.shadowColor = st.scan.running ? '#FFD369' : '#00E5FF'
      ctx.shadowBlur = 14
      ctx.arc(cx, cy, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.font = '9px "JetBrains Mono", monospace'
      ctx.fillStyle = 'rgba(130,146,171,0.7)'
      ctx.fillText(st.scan.running ? 'SCANNING' : 'AI ENGINE', cx, cy + 9)

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    const pick = (ev: MouseEvent): Bubble | null => {
      const rect = canvas.getBoundingClientRect()
      const mx = ev.clientX - rect.left
      const my = ev.clientY - rect.top
      let found: Bubble | null = null
      let best = Infinity
      for (const b of bubblesRef.current) {
        const d = Math.hypot(b.x - mx, b.y - my)
        if (d < b.r + 8 && d < best) {
          best = d
          found = b
        }
      }
      return found
    }

    const onMove = (ev: MouseEvent) => {
      const hit = pick(ev)
      hoverRef.current = hit?.id ?? null
      canvas.style.cursor = hit ? 'pointer' : 'crosshair'
    }
    const onClick = (ev: MouseEvent) => {
      const hit = pick(ev)
      if (hit) openSheet(hit.id)
    }
    const onLeave = () => {
      hoverRef.current = null
    }

    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('click', onClick)
    canvas.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('click', onClick)
      canvas.removeEventListener('mouseleave', onLeave)
    }
  }, [openSheet])

  return (
    <Panel
      className="radar-panel fade-up"
      idx="RADAR"
      title="AI 全市场扫描雷达"
      sub={scan.running ? `扫描中 ${scan.progress}%` : '引擎待命'}
      flush
    >
      <div className="radar-wrap">
        <canvas ref={canvasRef} className="radar-canvas" />
        <div className="radar-chip">
          <i className="status-dot" />
          RADAR.ACTIVE · 8 支题材
        </div>
        <div className="radar-stat">
          扫描快讯 <b>1,284</b>
          <br />
          命中题材 <b>8</b>
          <br />
          锁定 <b>{lockedTheme ? '高价值' : '待定'}</b>
        </div>
        <div className="radar-hint">点击光点打开题材研究档案 · 扫描进度与运行日志严格同步</div>
      </div>
    </Panel>
  )
}
