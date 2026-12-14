import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useApp } from '../store'
import { themeById, themeHue, type Tag } from '../data/demo'
import { Panel } from './shared'

const TAGS: (Tag | '全部')[] = ['全部', '政策', '产业', '公司', '海外', '研报']

const TAG_COLOR: Record<Tag, string> = {
  政策: '#FFD369',
  产业: '#00E5FF',
  公司: '#A855F7',
  海外: '#5B8DEF',
  研报: '#00D99D',
}

const IMPACT_CLASS: Record<string, string> = { 利好: 'bull', 中性: 'neu', 风险: 'risk' }

export default function NewsFeed() {
  const news = useApp((s) => s.news)
  const selectedTheme = useApp((s) => s.selectedTheme)
  const openNews = useApp((s) => s.openNews)
  const scan = useApp((s) => s.scan)
  const [tag, setTag] = useState<(typeof TAGS)[number]>('全部')
  const [q, setQ] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  const kw = q.trim().toLowerCase()
  const list = useMemo(() => {
    let arr = tag === '全部' ? news : news.filter((n) => n.tag === tag)
    if (kw) {
      arr = arr.filter((n) =>
        `${n.title} ${n.content} ${n.source} ${n.tag} ${themeById(n.themeId).name}`.toLowerCase().includes(kw),
      )
    }
    return arr
  }, [news, tag, kw])

  /* 有新情报插入时，积木堆顶部自动回滚，保证新积木可见 */
  const topId = news[0]?.id
  useEffect(() => {
    if (tag !== '全部') return
    listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [topId, tag])

  return (
    <Panel
      className="news-panel fade-up"
      idx="INTEL"
      title="实时情报流"
      sub={`${list.length} 条`}
      flush
    >
      <div className="news-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索情报关键词 / 来源 / 题材"
          aria-label="搜索情报"
        />
        {q && (
          <button className="news-search-clear" onClick={() => setQ('')} title="清空搜索">
            ✕
          </button>
        )}
      </div>
      <div className="news-filters">
        {TAGS.map((t) => (
          <button
            key={t}
            className={`filter-chip${tag === t ? ' active' : ''}`}
            onClick={() => setTag(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="news-list" ref={listRef}>
        {list.map((n, i) => (
          <article
            key={n.id}
            className={`news-item blk${n.themeId === selectedTheme ? ' selected' : ''}`}
            style={
              {
                '--tag': TAG_COLOR[n.tag],
                '--h': themeHue(n.themeId),
                '--i': Math.min(i, 12),
              } as CSSProperties
            }
            onClick={() => openNews(n.id)}
            title={`${n.content} · 点击查看 AI 解读`}
          >
            <div className="news-top">
              <span className="news-time">{n.time}</span>
              <span className="tag" style={{ color: TAG_COLOR[n.tag] }}>
                {n.tag}
              </span>
              {n.fresh && <i className="fresh-dot" title="首次出现" />}
            </div>
            <div className="news-title">{n.title}</div>
            <div className="news-meta">
              <span className="news-source">{n.source}</span>
              <span className="meter" title={`重要性 ${n.importance}`}>
                <span className="meter-fill" style={{ width: `${n.importance}%` }} />
              </span>
              <span className={`impact ${IMPACT_CLASS[n.impact]}`}>{n.impact}</span>
            </div>
          </article>
        ))}
        {list.length === 0 && (
          <div className="news-empty">
            未找到匹配「{q.trim()}」的情报
            <span>换个关键词，或切换上方来源分类</span>
          </div>
        )}
      </div>
      <div className="news-foot">
        <i className="status-dot" />
        {scan.running ? `扫描增量注入中 · ${scan.progress}%` : '信息流稳定 · 固定种子演示数据'}
      </div>
    </Panel>
  )
}
