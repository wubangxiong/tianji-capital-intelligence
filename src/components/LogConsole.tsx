import { useEffect, useRef, useState } from 'react'
import { useApp } from '../store'

export default function LogConsole() {
  const logs = useApp((s) => s.logs)
  const scan = useApp((s) => s.scan)
  const [collapsed, setCollapsed] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    const id = window.setTimeout(() => {
      el.scrollTop = el.scrollHeight
    }, 120)
    return () => window.clearTimeout(id)
  }, [logs])

  const status = scan.paused ? 'PAUSED' : scan.running ? 'RUNNING' : scan.done ? 'COMPLETE' : 'IDLE'
  const dot = scan.paused
    ? 'var(--cyan)'
    : scan.running
      ? 'var(--gold)'
      : scan.done
        ? 'var(--down)'
        : 'var(--muted-2)'

  return (
    <div className="log-console">
      <div className="log-hd">
        <span className="log-title">SYSTEM · 运行日志</span>
        <span className="log-status">
          <i className="status-dot" style={{ background: dot }} />
          {status}
        </span>
        <span className="log-task">
          {scan.paused
            ? `已暂停 · 停在第 ${Math.min(scan.step + 1, 13)}/13 阶段 · Space 继续`
            : scan.running
              ? runLabel(scan.step)
              : scan.done
                ? '深度扫描已完成 · AI 研究报告就绪'
                : '待命 · 可随时启动 AI 扫描'}
        </span>
        <div className="log-progress">
          <i style={{ width: `${scan.progress}%` }} />
        </div>
        <span className="log-pct">{scan.progress}%</span>
        <button className="log-toggle" onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? '展开 LOG' : '收起 LOG'}
        </button>
      </div>
      <div ref={bodyRef} className={`log-body${collapsed ? ' collapsed' : ''}`}>
        {logs.map((l) => (
          <div className={`log-line ${l.tone ?? 'muted'}`} key={l.id}>
            <span className="t">{l.time}</span>
            <span className="p">›</span>
            <span className="m">{l.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function runLabel(step: number): string {
  const labels = [
    '载入新闻原始语料',
    '事件抽取与实体识别',
    '题材聚类',
    '产业链映射',
    '预期差打分',
    '热度增速计算',
    '信息增量检测',
    '新闻增量注入',
    '生命周期定位',
    '高价值题材锁定',
    '策略规则生成',
    '回测一致性校验',
    '生成研究报告',
  ]
  return labels[Math.max(0, Math.min(labels.length - 1, step))] ?? '任务执行中'
}
