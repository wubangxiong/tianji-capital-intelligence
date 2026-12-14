import type { CSSProperties } from 'react'
import { HEAT_SECTORS, THEMES } from '../data/demo'
import { useApp } from '../store'
import { Panel, pct, toneClass } from './shared'

const tint = (hex: string, alpha: number): string => {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return `rgba(${r},${g},${b},${alpha})`
}

export default function HeatMap() {
  const selectedTheme = useApp((s) => s.selectedTheme)
  const openSheet = useApp((s) => s.openSheet)

  return (
    <Panel
      className="fade-up"
      idx="HEAT"
      title="题材热点地图"
      sub="色深代表热度 · 12 个题材"
      right={
        <div className="heat-legend">
          低
          <span className="scale" />
          高
        </div>
      }
    >
      <div className="heat-grid">
        {HEAT_SECTORS.map((s, i) => {
          const theme = THEMES.find((t) => t.name === s.name)
          const active = theme?.id === selectedTheme
          const style = {
            '--tile-bg': `linear-gradient(150deg, ${tint(s.color, 0.3)}, ${tint(s.color, 0.06)})`,
            '--tile-color': s.color,
            ...(i < 2 ? { gridColumn: 'span 2', gridRow: 'span 2' } : {}),
          } as CSSProperties

          return (
            <div
              key={s.name}
              className={`heat-tile${active ? ' active' : ''}`}
              style={style}
              onClick={() => theme && openSheet(theme.id)}
              title={theme ? `查看 ${theme.name} 研究档案` : s.name}
            >
              <div className="heat-name">{s.name}</div>
              <div className="heat-stage">{s.stage}</div>
              <div className="heat-bottom">
                <span className="heat-val">
                  {s.value}
                  <small>热度</small>
                </span>
                <span className={`heat-chg ${toneClass(s.change)}`}>{pct(s.change)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
