import { useState } from 'react'
import { Panel } from './shared'
import { FACTORS, DEMO_NOTE } from '../data/demo'
import { useApp } from '../store'


type Tok = { t: string; c?: 'kw' | 'fn' | 'st' | 'cm' }

const RULE: Tok[][] = [
  [{ t: '// ', c: 'cm' }, { t: '天机 · 主线题材挖掘策略 v4.2（演示规则）', c: 'cm' }],
  [{ t: 'strategy', c: 'kw' }, { t: ' ' }, { t: '"预期差回归"', c: 'st' }, { t: ' {' }],
  [{ t: '  universe', c: 'kw' }, { t: ': ' }, { t: 'A股全市场', c: 'st' }, { t: '  // 剔除 ST / 停牌' }],
  [{ t: '  signal', c: 'kw' }, { t: ': ' }, { t: 'expectation_gap', c: 'fn' }, { t: '(event, reaction)' }],
  [{ t: '  entry', c: 'kw' }, { t: ': ' }, { t: 'gap', c: 'fn' }, { t: ' >= ' }, { t: '35', c: 'st' }, { t: ' && ' }, { t: 'heat', c: 'fn' }, { t: ' > ' }, { t: '1.2', c: 'st' }],
  [{ t: '  filter', c: 'kw' }, { t: ': ' }, { t: 'lifecycle', c: 'fn' }, { t: ' in [' }, { t: '"逻辑形成"', c: 'st' }, { t: ', ' }, { t: '"资金试探"', c: 'st' }, { t: ']' }],
  [{ t: '  position', c: 'kw' }, { t: ': ' }, { t: 'kelly', c: 'fn' }, { t: '(0.25) ' }, { t: '// 单题材上限 25%' }],
  [{ t: '  stop', c: 'kw' }, { t: ': ' }, { t: 'ATR', c: 'fn' }, { t: '(2.0) ' }, { t: '或 逻辑证伪' }],
  [{ t: '  hold', c: 'kw' }, { t: ': ' }, { t: 'max', c: 'fn' }, { t: '(20d, 催化兑现)' }],
  [{ t: '  rebalance', c: 'kw' }, { t: ': ' }, { t: 'weekly', c: 'fn' }, { t: '(周五 14:45)' }],
  [{ t: '}' }],
  [{ t: '// ', c: 'cm' }, { t: '输出：候选标的篮子 + 每标的预期差权重', c: 'cm' }],
]

const META = [
  { k: 'STRATEGY', v: '预期差回归', s: 'v4.2' },
  { k: 'TARGET THEME', v: '固态电池', s: '主线' },
  { k: 'ENGINE', v: 'DeepSeek', s: '推理引擎' },
  { k: 'POSITION MODEL', v: 'Kelly 0.25', s: '半仓上限' },
  { k: 'RISK LEVEL', v: '中低', s: '3 / 5' },
  { k: 'BACKTEST WINDOW', v: '260 日', s: '模拟' },
]

const RULE_TEXT = RULE.map((line) => line.map((tk) => tk.t).join('')).join('\n')

export default function StrategyLab() {
  const selectedTheme = useApp((s) => s.selectedTheme)
  const scan = useApp((s) => s.scan)
  const [openFactor, setOpenFactor] = useState<string | null>(FACTORS[0]?.name ?? null)
  const [copied, setCopied] = useState(false)

  const copyRule = async () => {
    try {
      await navigator.clipboard.writeText(RULE_TEXT)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="strategy-grid">
      <Panel title="策略元信息" idx="07-A" sub="META">
        <div className="strat-meta">
          {META.map((m, i) => (
            <div className="meta-card" key={m.k} style={{ animationDelay: `${i * 45}ms` }}>
              <div className="k">{m.k}</div>
              <div className="v">
                {i === 1 ? selectedTheme === 'solid' ? m.v : '动态跟随' : m.v}
                <small>{m.s}</small>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="AI 策略生成 · 规则源码"
        idx="07-B"
        sub={scan.done ? 'GENERATED' : 'RULE ENGINE'}
        right={
          <button className={`kl-tool copy-rule${copied ? ' on' : ''}`} onClick={copyRule} title="复制策略规则源码">
            {copied ? '已复制 ✓' : '复制规则'}
          </button>
        }
      >
        <div className="code-block">
          {RULE.map((line, i) => (
            <div className="code-line" key={i}>
              <span className="ln">{String(i + 1).padStart(2, '0')}</span>
              <span>
                {line.map((tk, j) =>
                  tk.c ? (
                    <span key={j} className={tk.c}>
                      {tk.t}
                    </span>
                  ) : (
                    <span key={j}>{tk.t}</span>
                  ),
                )}
              </span>
            </div>
          ))}
        </div>
        <div className="strat-note">
          规则由大模型在八大评分因子上生成，仅用于研究与演示。{DEMO_NOTE}
        </div>
      </Panel>

      <Panel title="八大评分因子权重" idx="07-C" sub="点击展开因子说明">
        <div className="factor-list">
          {FACTORS.map((f, i) => (
            <div className="factor-block" key={f.name}>
              <div
                className={`factor-row${openFactor === f.name ? ' open' : ''}`}
                title={f.desc}
                onClick={() => setOpenFactor((cur) => (cur === f.name ? null : f.name))}
              >
                <span className="factor-name">{f.name}</span>
                <span className="factor-bar">
                  <i style={{ width: `${f.weight * 5}%`, transitionDelay: `${i * 60}ms` }} />
                </span>
                <span className="factor-w">{f.weight}%</span>
              </div>
              {openFactor === f.name && (
                <div className="factor-detail">
                  {f.desc}
                  <span>权重占评分模型 {f.weight}%，点击因子可收起。</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
