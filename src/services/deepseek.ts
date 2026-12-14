import { THEMES, themeById, type Theme } from '../data/demo'
import { DS_API, DS_MODEL, dsKey } from './dsKey'

export interface ReportPayload {
  /** 扫描结束时的题材评分表（themeId → 综合评分） */
  scores: Record<string, number>
  /** 当前锁定的主线题材 id */
  focusId: string
}

export interface ReportAnswer {
  mode: 'deepseek'
  text: string
  meta: { model: string; latencyMs: number; note: string }
}

const SYSTEM_PROMPT = [
  '你是「天机 · AI资本市场情报推演系统」的首席研究员，负责把多源情报聚合成一段研究结论。',
  '硬性规则：',
  '1. 只输出一个 JSON 对象：{"report":"研究报告正文"}，禁止输出 markdown、代码块、解释或多余文字。',
  '2. report 为 150~260 字简体中文，一段连贯的话，不要小标题、不要分点、不要换行。',
  '3. 只能使用用户消息中给出的题材、事件强度、市场反应、预期差、生命周期等数据，不得编造未提供的数字或事实。',
  '4. 不得出现「买入 / 卖出 / 加仓 / 减仓 / 推荐 / 目标价 / 必涨 / 稳赚」等投资建议或收益承诺，只做研究性判断。',
  '5. 语气专业、克制，明确指出当前预期差最大的 2~3 条线索，并提示需要验证的证伪条件。',
  '6. 不要输出推理过程或思维链。',
].join('\n')

function themeLine(t: Theme, score: number): string {
  const gap = Math.round(t.event - t.reaction)
  return [
    `题材：${t.name}（${t.code}）`,
    `事件强度 ${t.event}`,
    `市场反应 ${t.reaction}`,
    `预期差 ${gap > 0 ? '+' : ''}${gap}`,
    `综合评分 ${score.toFixed(1)}`,
    `生命周期 ${t.lifecycle}`,
    `要点 ${t.eventSummary}`,
  ].join(' · ')
}

function userPrompt(payload: ReportPayload): string {
  const ranked = [...THEMES].sort((a, b) => (payload.scores[b.id] ?? 0) - (payload.scores[a.id] ?? 0))
  const focus = themeById(payload.focusId)
  const lines = [
    '以下是本次全市场深度扫描的题材快照（按综合评分降序）：',
    ...ranked.slice(0, 4).map((t) => themeLine(t, payload.scores[t.id] ?? 0)),
    `当前锁定主线：${focus.name}`,
    `主线催化：${focus.catalysts.slice(0, 3).join('；')}`,
    `主线风险：${focus.counter.slice(0, 2).join('；')}`,
    '请综合以上数据，输出本轮的 AI 深度研究结论。',
  ]
  return lines.join('\n')
}

/** 从响应中提取研究结论：优先解析 JSON 的 report 字段，其次按纯文本兜底 */
function extractReport(raw: string): string {
  const text = raw.trim()
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(text)
  const body = fence ? fence[1].trim() : text
  const start = body.indexOf('{')
  const end = body.lastIndexOf('}')
  if (start >= 0 && end > start) {
    try {
      const parsed: unknown = JSON.parse(body.slice(start, end + 1))
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const value = (parsed as Record<string, unknown>).report
        if (typeof value === 'string' && value.trim().length >= 20) {
          return value.trim().slice(0, 600)
        }
      }
    } catch {
      /* JSON 解析失败时继续按纯文本处理 */
    }
  }
  const plain = body.replace(/^```[a-z]*\s*/i, '').replace(/```$/, '').trim()
  if (plain.length >= 20) return plain.slice(0, 600)
  throw new Error('DeepSeek 返回内容为空或过短')
}

/**
 * 浏览器直连 DeepSeek（用户自备 Key）。
 * Key 只从本机 localStorage 读取，不经过任何第三方服务器，也不写进仓库。
 */
export async function requestReportFromDeepSeek(payload: ReportPayload): Promise<ReportAnswer> {
  const key = dsKey()
  if (!key) throw new Error('未配置 DeepSeek API Key')

  const started = performance.now()
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 45_000)

  let res: Response
  try {
    res = await fetch(DS_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: DS_MODEL,
        temperature: 0.45,
        max_tokens: 700,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt(payload) },
        ],
      }),
      signal: controller.signal,
    })
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('DeepSeek 请求超时（45s）')
    }
    throw new Error(`无法连接 DeepSeek：${err instanceof Error ? err.message : '网络错误'}`)
  } finally {
    window.clearTimeout(timer)
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`DeepSeek HTTP ${res.status}${detail ? ` · ${detail.slice(0, 160)}` : ''}`)
  }

  const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] }
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('DeepSeek 响应缺少 message.content')
  }

  return {
    mode: 'deepseek',
    text: extractReport(content),
    meta: {
      model: DS_MODEL,
      latencyMs: Math.round(performance.now() - started),
      note: '浏览器直连 DeepSeek · 你的 Key 仅保存在本机',
    },
  }
}
