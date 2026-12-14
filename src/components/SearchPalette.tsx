import { useEffect, useMemo, useRef, useState } from 'react'
import { THEMES, themeById } from '../data/demo'
import { useApp } from '../store'
import { gapOf } from './shared'

type Hit =
  | { kind: 'theme'; key: string; title: string; meta: string; id: string }
  | { kind: 'news'; key: string; title: string; meta: string; id: string }
  | { kind: 'stock'; key: string; title: string; meta: string; themeId: string }

const KIND_LABEL: Record<Hit['kind'], string> = {
  theme: '题材',
  news: '情报',
  stock: '个股',
}

export default function SearchPalette() {
  const news = useApp((s) => s.news)
  const closeSearch = useApp((s) => s.closeSearch)
  const openNews = useApp((s) => s.openNews)
  const openSheet = useApp((s) => s.openSheet)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const kw = q.trim().toLowerCase()

  const hot = useMemo(() => news.slice(0, 5), [news])
  const hotThemes = useMemo(
    () => [...THEMES].sort((a, b) => gapOf(b.event, b.reaction) - gapOf(a.event, a.reaction)).slice(0, 3),
    [],
  )

  const groups = useMemo(() => {
    if (!kw) {
      const themes: Hit[] = hotThemes.map((t) => ({
        kind: 'theme',
        key: t.id,
        title: t.name,
        meta: `${t.code} · 预期差 +${gapOf(t.event, t.reaction)} · ${t.lifecycle}`,
        id: t.id,
      }))
      const items: Hit[] = hot.map((n) => ({
        kind: 'news',
        key: n.id,
        title: n.title,
        meta: `${n.time} · ${n.source} · ${themeById(n.themeId).name}`,
        id: n.id,
      }))
      return { themes, news: items, stocks: [] as Hit[] }
    }

    const themes: Hit[] = THEMES.filter((t) =>
      [t.name, t.code, t.headline, t.eventSummary, ...t.sectors].join(' ').toLowerCase().includes(kw),
    )
      .slice(0, 4)
      .map((t) => ({
        kind: 'theme',
        key: t.id,
        title: t.name,
        meta: `${t.code} · 预期差 +${gapOf(t.event, t.reaction)} · ${t.lifecycle}`,
        id: t.id,
      }))

    const items: Hit[] = news
      .filter((n) =>
        [n.title, n.content, n.source, n.tag, themeById(n.themeId).name].join(' ').toLowerCase().includes(kw),
      )
      .slice(0, 8)
      .map((n) => ({
        kind: 'news',
        key: n.id,
        title: n.title,
        meta: `${n.time} · ${n.source} · ${themeById(n.themeId).name}`,
        id: n.id,
      }))

    const stocks: Hit[] = []
    THEMES.forEach((t) => {
      t.stocks.forEach((s) => {
        if ([s.name, s.code, s.note].join(' ').toLowerCase().includes(kw)) {
          stocks.push({
            kind: 'stock',
            key: `${t.id}-${s.code}`,
            title: `${s.name} ${s.code}`,
            meta: `${t.name} · ${s.note}`,
            themeId: t.id,
          })
        }
      })
    })

    return { themes, news: items, stocks: stocks.slice(0, 6) }
  }, [kw, news, hot, hotThemes])

  const flat = useMemo(() => [...groups.themes, ...groups.news, ...groups.stocks], [groups])

  const run = (hit: Hit) => {
    closeSearch()
    if (hit.kind === 'news') {
      openNews(hit.id)
    } else if (hit.kind === 'theme') {
      openSheet(hit.id)
    } else {
      openSheet(hit.themeId)
    }
  }

  useEffect(() => setActive(0), [kw])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeSearch()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActive((v) => (flat.length ? (v + 1) % flat.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActive((v) => (flat.length ? (v - 1 + flat.length) % flat.length : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const hit = flat[active]
        if (!hit) return
        run(hit)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const renderGroup = (label: string, items: Hit[], offset: number) => {
    if (!items.length) return null
    return (
      <div className="sp-group" key={label}>
        <div className="sp-label">
          {label}
          <em>{items.length}</em>
        </div>
        {items.map((h, i) => {
          const idx = offset + i
          return (
            <button
              key={h.key}
              className={`sp-item${idx === active ? ' on' : ''}`}
              onMouseEnter={() => setActive(idx)}
              onClick={() => run(h)}
            >
              <span className={`sp-kind k-${h.kind}`}>{KIND_LABEL[h.kind]}</span>
              <span className="sp-main">
                <span className="sp-title">{h.title}</span>
                <span className="sp-meta">{h.meta}</span>
              </span>
              <span className="sp-enter">↵</span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className="search-mask" onClick={closeSearch}>
      <div className="search-box" onClick={(e) => e.stopPropagation()}>
        <div className="search-in">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索情报 / 题材 / 个股 / 来源…"
            aria-label="全局搜索"
          />
          {q ? (
            <button className="sp-clear" onClick={() => setQ('')} title="清空">
              ✕
            </button>
          ) : (
            <kbd>ESC</kbd>
          )}
        </div>

        <div className="sp-body">
          {!kw && (
            <div className="sp-hint">
              未输入关键词，展示当前热门情报与高预期差题材 · 支持标题 / 正文 / 来源 / 代码检索
            </div>
          )}
          {renderGroup('题材', groups.themes, 0)}
          {renderGroup('情报', groups.news, groups.themes.length)}
          {renderGroup(
            '个股',
            groups.stocks,
            groups.themes.length + groups.news.length,
          )}
          {kw && flat.length === 0 && (
            <div className="sp-empty">
              没有匹配「{q.trim()}」的结果
              <span>试试题材名（固态电池）、来源（工信部）或股票代码（300750）</span>
            </div>
          )}
        </div>

        <div className="search-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> 选择
          </span>
          <span>
            <kbd>↵</kbd> 打开
          </span>
          <span>
            <kbd>ESC</kbd> 关闭
          </span>
          <em>DEMO 数据 · 本地检索</em>
        </div>
      </div>
    </div>
  )
}
