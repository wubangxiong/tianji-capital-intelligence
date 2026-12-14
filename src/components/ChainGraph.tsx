import { useEffect, useRef, useState } from 'react'
import { CHAIN_LINKS, CHAIN_NODES, themeById, type ChainNode } from '../data/demo'
import { useApp } from '../store'
import { Panel } from './shared'

const NODE_MAP: Record<string, ChainNode> = Object.fromEntries(CHAIN_NODES.map((n) => [n.id, n]))

const NODE_THEME: Record<string, string> = {
  root: 'cooling',
  compute: 'packaging',
  gpu: 'packaging',
  server: 'packaging',
  pack: 'packaging',
  pcb: 'packaging',
  cool: 'cooling',
  liquid: 'cooling',
  temp: 'cooling',
  fluid: 'cooling',
  heatx: 'cooling',
}

const L2_ORDER = ['gpu', 'server', 'pack', 'pcb', 'trans', 'grid', 'mat', 'storage', 'liquid', 'temp', 'fluid', 'heatx']

const L1_ORDER = ['compute', 'power', 'cool', 'risk']

interface Pos {
  x: number
  y: number
  r: number
}

const radiusOf = (n: ChainNode): number => (n.level === 0 ? 24 : n.level === 1 ? 15 : n.size * 0.68)

function buildLayout(w: number, h: number): Record<string, Pos> {
  const pos: Record<string, Pos> = {}
  const root: Pos = { x: w * 0.155, y: h * 0.5, r: radiusOf(NODE_MAP.root) }
  pos.root = root

  const l2y: number[] = L2_ORDER.map((_, i) => h * (0.11 + Math.floor(i / 4) * 0.28 + (i % 4) * 0.075))
  L2_ORDER.forEach((id, i) => {
    pos[id] = { x: w * 0.855, y: l2y[i], r: radiusOf(NODE_MAP[id]) }
  })

  L1_ORDER.forEach((id) => {
    if (id === 'risk') {
      pos[id] = { x: w * 0.5, y: h * 0.94, r: radiusOf(NODE_MAP[id]) }
      return
    }
    const kids = L2_ORDER.map((k, i) => ({ k, i })).filter(({ k }) => {
      const link = CHAIN_LINKS.find((l) => l.source === id && l.target === k)
      return !!link
    })
    const avg = kids.reduce((s, { i }) => s + l2y[i], 0) / Math.max(1, kids.length)
    pos[id] = { x: w * 0.5, y: avg, r: radiusOf(NODE_MAP[id]) }
  })

  return pos
}

export default function ChainGraph() {
  const [selected, setSelected] = useState('root')
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null)
  const openSheet = useApp((s) => s.openSheet)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const posRef = useRef<Record<string, Pos>>({})
  const hoverIdRef = useRef<string | null>(null)
  const selectedRef = useRef(selected)
  selectedRef.current = selected

  const node = NODE_MAP[selected] ?? NODE_MAP.root
  const relatedId = NODE_THEME[selected]
  const related = relatedId ? themeById(relatedId) : null

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let raf = 0
    const start = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      posRef.current = buildLayout(w, h)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const bezier = (s: Pos, t: Pos, p: number) => {
      const dx = Math.max(40, Math.abs(t.x - s.x) * 0.5)
      const c1x = s.x + dx
      const c2x = t.x - dx
      const u = 1 - p
      return {
        x: u * u * u * s.x + 3 * u * u * p * c1x + 3 * u * p * p * c2x + p * p * p * t.x,
        y: u * u * u * s.y + 3 * u * u * p * s.y + 3 * u * p * p * t.y + p * p * p * t.y,
      }
    }

    const draw = (now: number) => {
      const t = (now - start) / 1000
      const pos = posRef.current
      ctx.clearRect(0, 0, w, h)

      // 背景微光
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.55)
      bg.addColorStop(0, 'rgba(255,211,105,0.05)')
      bg.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // 连线
      CHAIN_LINKS.forEach((link) => {
        const s = pos[link.source]
        const e = pos[link.target]
        if (!s || !e) return
        const revealed = link.type === 'risk' ? Math.min(1, Math.max(0, (t - 0.4) / 0.5)) : Math.min(1, Math.max(0, (t - 0.15) / 0.6))
        if (revealed <= 0) return

        const dx = Math.max(40, Math.abs(e.x - s.x) * 0.5)
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.bezierCurveTo(s.x + dx, s.y, e.x - dx, e.y, e.x, e.y)
        if (link.type === 'risk') {
          ctx.strokeStyle = `rgba(255,54,92,${0.5 * revealed})`
          ctx.setLineDash([4, 5])
          ctx.lineWidth = 1.1
        } else if (link.type === 'indirect') {
          ctx.strokeStyle = `rgba(0,229,255,${0.35 * revealed})`
          ctx.setLineDash([3, 5])
          ctx.lineWidth = 1
        } else {
          ctx.strokeStyle = `rgba(255,211,105,${0.34 * revealed})`
          ctx.setLineDash([])
          ctx.lineWidth = 1 + link.strength * 0.22
        }
        ctx.stroke()
        ctx.setLineDash([])

        // 粒子流动
        if (revealed >= 1) {
          for (let k = 0; k < 2; k++) {
            const p = ((t * 0.22 + k * 0.5 + CHAIN_LINKS.indexOf(link) * 0.17) % 1)
            const q = bezier(s, e, p)
            ctx.beginPath()
            ctx.fillStyle =
              link.type === 'risk'
                ? 'rgba(255,54,92,0.85)'
                : link.type === 'indirect'
                  ? 'rgba(0,229,255,0.8)'
                  : 'rgba(255,211,105,0.85)'
            ctx.shadowColor = link.type === 'risk' ? '#FF365C' : link.type === 'indirect' ? '#00E5FF' : '#FFD369'
            ctx.shadowBlur = 6
            ctx.arc(q.x, q.y, 1.6, 0, Math.PI * 2)
            ctx.fill()
            ctx.shadowBlur = 0
          }
        }
      })

      // 节点
      CHAIN_NODES.forEach((n, idx) => {
        const p = pos[n.id]
        if (!p) return
        const delay = n.level === 0 ? 0.15 : n.level === 1 ? 0.45 : 0.75
        const alpha = Math.min(1, Math.max(0, (t - delay) / 0.4))
        if (alpha <= 0) return

        const isSel = n.id === selectedRef.current
        const isHover = n.id === hoverIdRef.current

        ctx.globalAlpha = alpha

        if (n.level === 0 || isSel) {
          const pulse = (Math.sin(t * 2 + idx) + 1) / 2
          ctx.beginPath()
          ctx.strokeStyle = n.level === 0 ? `rgba(255,211,105,${0.18 + pulse * 0.2})` : 'rgba(255,211,105,0.35)'
          ctx.lineWidth = 1
          ctx.arc(p.x, p.y, p.r + 7 + pulse * 4, 0, Math.PI * 2)
          ctx.stroke()
        }

        const fill = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 1, p.x, p.y, p.r)
        fill.addColorStop(0, 'rgba(10,18,30,0.95)')
        fill.addColorStop(1, n.color)
        ctx.beginPath()
        ctx.fillStyle = fill
        ctx.globalAlpha = alpha * 0.9
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = alpha
        ctx.beginPath()
        ctx.strokeStyle = isSel ? '#FFD369' : n.verified ? n.color : 'rgba(168,85,247,0.85)'
        ctx.lineWidth = isSel ? 1.8 : 1
        if (!n.verified) ctx.setLineDash([2, 3])
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])

        if (isHover) {
          ctx.beginPath()
          ctx.strokeStyle = 'rgba(255,255,255,0.75)'
          ctx.arc(p.x, p.y, p.r + 3, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.textBaseline = 'middle'
        if (n.level === 0) {
          ctx.font = '700 11px "Microsoft YaHei", sans-serif'
          ctx.fillStyle = '#FFD369'
          ctx.textAlign = 'center'
          ctx.fillText(n.name, p.x, p.y + p.r + 12)
        } else if (n.level === 1) {
          ctx.font = '600 10px "Microsoft YaHei", sans-serif'
          ctx.fillStyle = n.color === '#FF365C' ? '#FF8A9F' : '#dbe6f3'
          ctx.textAlign = 'center'
          ctx.fillText(n.name, p.x, p.y - p.r - 9)
        } else {
          ctx.font = '9px "Microsoft YaHei", sans-serif'
          ctx.fillStyle = n.verified ? '#b9c5d6' : 'rgba(196,152,247,0.95)'
          ctx.textAlign = 'left'
          const labelX = Math.min(p.x + p.r + 7, w - 54)
          ctx.fillText(n.name, labelX, p.y)
        }
        ctx.globalAlpha = 1
      })

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    const pick = (ev: MouseEvent): ChainNode | null => {
      const rect = canvas.getBoundingClientRect()
      const mx = ev.clientX - rect.left
      const my = ev.clientY - rect.top
      let found: ChainNode | null = null
      let best = Infinity
      CHAIN_NODES.forEach((n) => {
        const p = posRef.current[n.id]
        if (!p) return
        const d = Math.hypot(p.x - mx, p.y - my)
        if (d < Math.max(13, p.r + 5) && d < best) {
          best = d
          found = n
        }
      })
      return found
    }

    const onMove = (ev: MouseEvent) => {
      const hit = pick(ev)
      hoverIdRef.current = hit?.id ?? null
      if (hit) {
        const rect = canvas.getBoundingClientRect()
        setHover({ id: hit.id, x: ev.clientX - rect.left, y: ev.clientY - rect.top })
        canvas.style.cursor = 'pointer'
      } else {
        setHover(null)
        canvas.style.cursor = 'default'
      }
    }
    const onClick = (ev: MouseEvent) => {
      const hit = pick(ev)
      if (hit) setSelected(hit.id)
    }
    const onLeave = () => {
      hoverIdRef.current = null
      setHover(null)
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
  }, [])

  const hoverNode = hover ? NODE_MAP[hover.id] : null

  return (
    <Panel
      className="fade-up"
      idx="CHAIN"
      title="产业链粒子关系图"
      sub="事件源 → 直接环节 → 间接推演"
      flush
    >
      <div className="chain-layout">
        <div className="chain-wrap">
          <canvas ref={canvasRef} className="chain-canvas" />
          {hover && hoverNode && (
            <div className="chain-tip" style={{ left: hover.x + 14, top: hover.y + 12 }}>
              <b>{hoverNode.name}</b>
              {hoverNode.impact}
              <span className={`ver ${hoverNode.verified ? 'ok' : 'no'}`}>
                {hoverNode.verified ? '已验证环节' : '推演待验证'}
              </span>
            </div>
          )}
        </div>
        <aside className="chain-side">
          <div className="side-kicker">NODE.INSPECT</div>
          <h4>{node.name}</h4>
          <p>{node.impact}</p>
          <div className="side-kicker">EVIDENCE</div>
          <ul className="evidence-list">
            {node.evidence.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          {related ? (
            <button className="chain-cta" onClick={() => openSheet(related.id)} title="打开题材研究档案">
              查看受益题材「{related.name}」研究档案 →
            </button>
          ) : (
            <p className="chain-note">该节点暂无直接对应题材，属间接推演线索，不单独建仓。</p>
          )}
          <div className="side-kicker">LINK.TYPE</div>
          <div className="chain-legend">
            <span>
              <i /> 直接影响
            </span>
            <span>
              <i className="dash" /> 间接推演
            </span>
            <span>
              <i className="risk" /> 风险方向
            </span>
          </div>
          <p style={{ color: 'var(--muted-2)' }}>
            点击任意节点查看证据链。虚线节点表示尚未获得订单或公告验证，仅作为推演线索，不构成结论。
          </p>
        </aside>
      </div>
    </Panel>
  )
}
