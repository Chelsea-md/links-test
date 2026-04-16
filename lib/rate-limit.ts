/**
 * Rate Limiter
 *
 * [패치 1] store Map 최대 크기 제한 → 메모리 소진 방지
 * [패치 2] getIp: x-real-ip 사용, 위조 불가한 마지막 XFF 값 fallback
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

// [패치] Map 최대 크기: 50,000개 초과 시 가장 오래된 항목 삭제
const MAX_STORE_SIZE = 50_000

function evictOldest() {
  // 만료된 항목 먼저 정리
  const now = Date.now()
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) {
      store.delete(key)
      if (store.size <= MAX_STORE_SIZE * 0.8) return
    }
  }
  // 여전히 크면 가장 오래된 20% 강제 삭제
  const deleteCount = Math.floor(store.size * 0.2)
  let deleted = 0
  for (const key of store.keys()) {
    store.delete(key)
    if (++deleted >= deleteCount) break
  }
}

setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) store.delete(key)
  }
}, 60_000)

interface RateLimitOptions {
  limit: number
  windowMs: number
}

export function rateLimit(key: string, opts: RateLimitOptions): { ok: boolean; remaining: number } {
  // [패치] Map 크기 초과 시 정리
  if (store.size >= MAX_STORE_SIZE) evictOldest()

  const now = Date.now()
  const entry = store.get(key)

  if (!entry || entry.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + opts.windowMs })
    return { ok: true, remaining: opts.limit - 1 }
  }

  entry.count++
  const remaining = Math.max(0, opts.limit - entry.count)
  if (entry.count > opts.limit) return { ok: false, remaining: 0 }
  return { ok: true, remaining }
}

/**
 * IP 추출 — X-Forwarded-For 스푸핑 방지
 * Vercel 인프라 레벨 헤더(x-real-ip) 우선 사용
 */
export function getIp(req: Request): string {
  const realIp = req.headers.get('x-real-ip')
  if (realIp) return realIp.trim()

  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const parts = forwarded.split(',')
    return parts[parts.length - 1].trim()
  }

  return 'unknown'
}

export const limits = {
  login:  (ip: string) => rateLimit(`login:${ip}`,  { limit: 5,   windowMs: 10 * 60_000 }),
  click:  (ip: string) => rateLimit(`click:${ip}`,  { limit: 60,  windowMs: 60_000 }),
  upload: (ip: string) => rateLimit(`upload:${ip}`, { limit: 10,  windowMs: 60_000 }),
  admin:  (ip: string) => rateLimit(`admin:${ip}`,  { limit: 100, windowMs: 60_000 }),
  // [패치] GET 엔드포인트용 rate limit 추가
  read:   (ip: string) => rateLimit(`read:${ip}`,   { limit: 300, windowMs: 60_000 }),
}
