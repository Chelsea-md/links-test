export interface Profile {
  id: string
  handle: string
  bio: string
  logo_url: string | null
  logo_text: string
  updated_at: string
}

export interface Social {
  id: string
  label: string
  url: string
  icon_text: string
  icon_url: string | null
  icon_mode: 'text' | 'img'
  sort_order: number
}

export interface Section {
  id: string
  title: string
  sort_order: number
  links?: Link[]
}

export interface Link {
  id: string
  section_id: string
  title: string
  subtitle: string | null
  url: string
  icon_text: string
  icon_url: string | null
  icon_mode: 'text' | 'img'
  sort_order: number
  click_count: number
  visible: boolean     // Phase 1: 표시/숨김 토글
  new_tab: boolean     // Phase 1: 새 탭으로 열기
}

export interface Click {
  id: string
  link_id: string
  clicked_at: string
}

// Theme / Design
export type ThemeElementKey = 'handle' | 'bio' | 'sectionTitle' | 'linkTitle' | 'linkSubtitle' | 'socialBar'

export interface ElementStyle {
  fontFamily: string
  fontSize: number
}

export interface SpacingSettings {
  headerBottom: number      // 프로필 헤더 아래 간격
  socialBottom: number      // 소셜 바 아래 간격
  sectionGap: number        // 섹션 간 간격
  linkHeight: number        // 링크 카드 높이
  contentPadding: number    // 전체 좌우 패딩
}

export interface ThemeSettings {
  handle: ElementStyle
  bio: ElementStyle
  sectionTitle: ElementStyle
  linkTitle: ElementStyle
  linkSubtitle: ElementStyle
  socialBar: ElementStyle
  spacing: SpacingSettings
}

export interface DailyStat {
  date: string
  count: number
}

// Unified analytics events
export type EventType = 'link_click' | 'social_click' | 'share_click'

export interface AnalyticsEvent {
  id: string
  event_type: EventType
  item_key: string
  item_title: string | null
  occurred_at: string
}

export interface EventStats {
  total: number
  days: number
  daily: DailyStat[]
  byType: Record<EventType, number>
  topLinks: { key: string; title: string; count: number }[]
  topSocials: { key: string; title: string; count: number }[]
  shareBreakdown: Record<string, number>
}

// Phase 1: 기간별 클릭 집계
export interface ClicksByDay {
  day: string
  count: number
}

export interface ClicksByHour {
  hour: string
  count: number
}

// Phase 1: 애널리틱스 기간 필터
export type AnalyticsPeriod = 'today' | '7d' | '30d' | 'all'
