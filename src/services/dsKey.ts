import { useSyncExternalStore } from 'react'

/** 用户自备 DeepSeek Key：只存本机 localStorage，绝不写进代码或上传仓库 */
export const DS_KEY_LS = 'tj_ds_key'
export const DS_API = 'https://api.deepseek.com/chat/completions'
export const DS_MODEL = 'deepseek-chat'

const EVENT = 'tj-ds-key-change'

export function dsKey(): string {
  try {
    return (window.localStorage.getItem(DS_KEY_LS) ?? '').trim()
  } catch {
    return ''
  }
}

export function dsKeyValid(key: string): boolean {
  return /^sk-[A-Za-z0-9_-]{16,}$/.test(key.trim())
}

export function maskKey(key: string): string {
  const k = key.trim()
  return k ? `${k.slice(0, 5)}…${k.slice(-4)}` : ''
}

export function saveDsKey(key: string): boolean {
  const v = key.trim()
  if (!dsKeyValid(v)) return false
  try {
    window.localStorage.setItem(DS_KEY_LS, v)
  } catch {
    return false
  }
  window.dispatchEvent(new Event(EVENT))
  return true
}

export function clearDsKey(): void {
  try {
    window.localStorage.removeItem(DS_KEY_LS)
  } catch {
    /* 忽略：浏览器禁用本地存储时无需处理 */
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

/** 订阅本机 Key 变化，组件随保存 / 清除实时刷新 */
export function useDsKey(): string {
  return useSyncExternalStore(subscribe, dsKey, () => '')
}
