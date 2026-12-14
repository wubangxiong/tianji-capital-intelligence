import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import ScanRadar from './ScanRadar'
import KLineChart from './KLineChart'
import ThemeRanking from './ThemeRanking'
import { useApp } from '../store'
import { DEMO_NOTE } from '../data/demo'

type Ratio = '16:9' | '9:16' | '4:3'
const RATIOS: { key: Ratio; value: string }[] = [
  { key: '16:9', value: '16 / 9' },
  { key: '9:16', value: '9 / 16' },
  { key: '4:3', value: '4 / 3' },
]

const SCENES = [
  { key: 'title', cn: '天机', en: 'AI CAPITAL INTELLIGENCE', desc: '不只追踪已经发生的行情，更研究正在形成的市场预期' },
  { key: 'radar', cn: 'AI 动态扫描雷达', en: 'DYNAMIC SCAN RADAR', desc: '全市场题材扫描 · 实时预期差定位' },
  { key: 'kline', cn: '价格反应不足', en: 'PRICE REACTION GAP', desc: '量能与事件共振，识别反应滞后的题材脉络' },
  { key: 'rank', cn: 'AI 潜在主线研究榜', en: 'POTENTIAL MAINLINE RANK', desc: '按八因子综合评分动态重排' },
  { key: 'tail', cn: '高价值题材锁定', en: 'HIGH-VALUE THEME LOCKED', desc: '固态电池 · 预期差 +64 · 进入深度研究队列' },
]

export default function DirectorMode() {
  const closeDirector = useApp((s) => s.closeDirector)
  const vertical = useApp((s) => s.vertical)
  const [ratio, setRatio] = useState<Ratio>(vertical ? '9:16' : '16:9')
  const [scene, setScene] = useState(0)
  const sceneRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tl = gsap.timeline({ repeat: -1 })
    SCENES.forEach((_, i) => {
      tl.call(() => setScene(i), [], i * 6)
    })
    if (progressRef.current) {
      gsap.fromTo(
        progressRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: SCENES.length * 6, ease: 'none', repeat: -1, transformOrigin: 'left center' },
      )
    }
    return () => {
      tl.kill()
    }
  }, [])

  useEffect(() => {
    if (!sceneRef.current) return
    const tween = gsap.fromTo(
      sceneRef.current,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
    )
    return () => {
      tween.kill()
    }
  }, [scene])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDirector()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeDirector])

  const cur = SCENES[scene]

  const frameStyle: React.CSSProperties =
    ratio === '9:16'
      ? { aspectRatio: '9 / 16', height: '76vh', width: 'auto' }
      : { aspectRatio: ratio === '16:9' ? '16 / 9' : '4 / 3', width: 'min(94%, 1360px)' }

  return (
    <div className="director">
      <button className="director-close" onClick={closeDirector} title="退出导演模式 (Esc)">
        ✕
      </button>

      <div className="director-stage">
        <div className="director-frame" style={frameStyle}>
          <div className="director-scene">
            <div className="director-brand">
              <div>
                <div className="d-cn">天机</div>
                <div className="d-en">DEEPSEEK · CAPITAL INTELLIGENCE</div>
              </div>
              <div className="d-time">2026-12-13 · DEMO</div>
            </div>

            <div className="director-canvas">
              <div ref={sceneRef} style={{ width: '100%', height: '100%' }} key={cur.key}>
                {cur.key === 'title' || cur.key === 'tail' ? (
                  <div className="scene-fill">
                    <div className="scene-title">
                      <h2>{cur.cn}</h2>
                      <p>{cur.desc}</p>
                    </div>
                  </div>
                ) : cur.key === 'radar' ? (
                  <div className="scene-fill" style={{ paddingTop: 10 }}>
                    <ScanRadar />
                  </div>
                ) : cur.key === 'kline' ? (
                  <div className="scene-fill">
                    <KLineChart tall />
                  </div>
                ) : (
                  <div className="scene-fill">
                    <ThemeRanking />
                  </div>
                )}
              </div>

              <div className="scene-caption">{cur.en}</div>
              <div className="scene-counter">
                {String(scene + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
              </div>
            </div>
          </div>

          <div className="director-note">{DEMO_NOTE}</div>
        </div>
      </div>

      <div className="director-hud">
        {RATIOS.map((r) => (
          <button
            key={r.key}
            className={`ratio-btn${ratio === r.key ? ' active' : ''}`}
            onClick={() => setRatio(r.key)}
          >
            {r.key}
          </button>
        ))}
        <div style={{ width: 160, height: 3, background: 'rgba(120,150,190,0.16)', overflow: 'hidden', marginLeft: 8 }}>
          <div ref={progressRef} style={{ height: '100%', background: 'var(--gold)' }} />
        </div>
      </div>
    </div>
  )
}
