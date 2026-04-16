/**
 * 입력값 검증 & 새니타이징
 * XSS, 인젝션 공격 방지
 */

// URL이 안전한지 검증 (javascript: 프로토콜 등 차단)
export function isSafeUrl(url: string): boolean {
  if (!url || url === '#') return true
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol)
  } catch {
    // 상대 경로는 허용
    return url.startsWith('/') && !url.startsWith('//')
  }
}

// HTML 특수문자 이스케이프 (XSS 방지)
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

// 문자열 길이 제한 + 트림
export function sanitizeText(str: unknown, maxLength = 255): string {
  if (typeof str !== 'string') return ''
  return str.trim().slice(0, maxLength)
}

// 링크 데이터 검증
export function validateLink(data: Record<string, unknown>) {
  const errors: string[] = []

  const title = sanitizeText(data.title, 200)
  if (!title) errors.push('title is required')

  const url = sanitizeText(data.url, 2000)
  if (url && !isSafeUrl(url)) errors.push('url is not safe (only http/https allowed)')

  const subtitle = sanitizeText(data.subtitle ?? '', 200)
  const iconText = sanitizeText(data.icon_text ?? '', 10)
  const iconUrl = sanitizeText(data.icon_url ?? '', 2000)

  if (iconUrl && !isSafeUrl(iconUrl)) errors.push('icon_url is not safe')

  const iconMode = data.icon_mode === 'img' ? 'img' : 'text'

  return {
    valid: errors.length === 0,
    errors,
    data: { title, url, subtitle: subtitle || null, icon_text: iconText, icon_url: iconUrl || null, icon_mode: iconMode },
  }
}

// 소셜 데이터 검증
export function validateSocial(data: Record<string, unknown>) {
  const errors: string[] = []

  const label = sanitizeText(data.label, 20)
  const url = sanitizeText(data.url ?? '#', 2000)
  if (!isSafeUrl(url)) errors.push('url is not safe')

  const iconText = sanitizeText(data.icon_text ?? '', 10)
  const iconUrl = sanitizeText(data.icon_url ?? '', 2000)
  if (iconUrl && !isSafeUrl(iconUrl)) errors.push('icon_url is not safe')

  const iconMode = data.icon_mode === 'img' ? 'img' : 'text'

  return {
    valid: errors.length === 0,
    errors,
    data: { label, url, icon_text: iconText, icon_url: iconUrl || null, icon_mode: iconMode },
  }
}

// 파일 업로드 검증
export function validateUploadFile(file: File) {
  const MAX_SIZE = 2 * 1024 * 1024 // 2MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']

  if (file.size > MAX_SIZE) {
    return { valid: false, error: 'File size must be under 2MB' }
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only image files allowed (jpg, png, gif, webp, svg)' }
  }
  return { valid: true, error: null }
}
