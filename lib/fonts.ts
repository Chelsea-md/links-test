import { ThemeSettings, SpacingSettings } from '@/types'

export interface FontOption {
  name: string
  category: 'serif' | 'sans-serif' | 'monospace'
}

export const FONT_LIST: FontOption[] = [
  // Sans-serif
  { name: 'Inter', category: 'sans-serif' },
  { name: 'Manrope', category: 'sans-serif' },
  { name: 'Space Grotesk', category: 'sans-serif' },
  { name: 'DM Sans', category: 'sans-serif' },
  { name: 'Outfit', category: 'sans-serif' },
  { name: 'Sora', category: 'sans-serif' },
  { name: 'Noto Sans KR', category: 'sans-serif' },
  // Serif
  { name: 'Instrument Serif', category: 'serif' },
  { name: 'Playfair Display', category: 'serif' },
  { name: 'Lora', category: 'serif' },
  { name: 'Cormorant Garamond', category: 'serif' },
  { name: 'Noto Serif KR', category: 'serif' },
  // Monospace
  { name: 'JetBrains Mono', category: 'monospace' },
  { name: 'Fira Code', category: 'monospace' },
  { name: 'IBM Plex Mono', category: 'monospace' },
]

export const FONT_NAMES = FONT_LIST.map(f => f.name)

export const DEFAULT_SPACING: SpacingSettings = {
  headerBottom: 44,
  socialBottom: 28,
  sectionGap: 36,
  linkHeight: 80,
  contentPadding: 24,
}

export const DEFAULT_THEME: ThemeSettings = {
  handle:       { fontFamily: 'Instrument Serif', fontSize: 48 },
  bio:          { fontFamily: 'Instrument Serif', fontSize: 22 },
  sectionTitle: { fontFamily: 'JetBrains Mono',   fontSize: 16 },
  linkTitle:    { fontFamily: 'Manrope',           fontSize: 22 },
  linkSubtitle: { fontFamily: 'JetBrains Mono',   fontSize: 15 },
  socialBar:    { fontFamily: 'JetBrains Mono',   fontSize: 20 },
  spacing:      { ...DEFAULT_SPACING },
}

export const ELEMENT_LABELS: Record<string, string> = {
  handle:       '핸들 (이름)',
  bio:          '바이오 (소개)',
  sectionTitle: '섹션 제목',
  linkTitle:    '링크 제목',
  linkSubtitle: '링크 부제목',
  socialBar:    '소셜 바',
}

export const SPACING_LABELS: Record<keyof SpacingSettings, { label: string; min: number; max: number }> = {
  headerBottom:   { label: '헤더 아래 간격', min: 0, max: 80 },
  socialBottom:   { label: '소셜 바 아래 간격', min: 0, max: 60 },
  sectionGap:     { label: '섹션 간 간격', min: 10, max: 60 },
  linkHeight:     { label: '링크 카드 높이', min: 40, max: 100 },
  contentPadding: { label: '좌우 여백', min: 10, max: 40 },
}

export function buildGoogleFontsUrl(families: string[]): string {
  const unique = Array.from(new Set(families.filter(Boolean)))
  if (!unique.length) return ''
  const params = unique
    .map(f => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700`)
    .join('&')
  return `https://fonts.googleapis.com/css2?${params}&display=swap`
}
