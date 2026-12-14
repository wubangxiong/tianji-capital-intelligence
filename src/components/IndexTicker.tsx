import { INDEX_ROWS } from '../data/demo'
import { pct, toneClass } from './shared'

export default function IndexTicker() {
  return (
    <div className="ticker">
      <div className="ticker-track">
        {INDEX_ROWS.map((r) => (
          <div className="ticker-item" key={r.name}>
            <span className="ticker-name">{r.name}</span>
            <span className="ticker-val num">{r.value}</span>
            <span className={`ticker-chg num ${toneClass(r.change)}`}>{pct(r.change, 1)}</span>
            {r.unit && <span className="tiny">{r.unit}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
