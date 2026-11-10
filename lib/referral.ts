// Реферальная метка: calma.kg/?ref=ulan → помним 30 дней и прикладываем
// к заказу и заявке на дегустацию. Последняя пришедшая ссылка перезаписывает старую.
const STORAGE_KEY = 'calma_ref'
const TTL_MS = 30 * 24 * 60 * 60 * 1000
const REF_CODE_RE = /^[a-z0-9_-]{1,32}$/

interface StoredRef {
  code: string
  savedAt: number
}

export function captureRefFromUrl(): void {
  try {
    const code = new URLSearchParams(window.location.search).get('ref')?.trim().toLowerCase()
    if (!code || !REF_CODE_RE.test(code)) return
    const value: StoredRef = { code, savedAt: Date.now() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // localStorage недоступен (приватный режим) — метку просто не запоминаем
  }
}

export function getRefCode(): string | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return undefined
    const stored = JSON.parse(raw) as StoredRef
    if (Date.now() - stored.savedAt > TTL_MS) {
      localStorage.removeItem(STORAGE_KEY)
      return undefined
    }
    return REF_CODE_RE.test(stored.code) ? stored.code : undefined
  } catch {
    return undefined
  }
}
