export type Locale = 'ko' | 'en'

const translations = {
  // Nav
  'nav.title': { ko: 'CONX Ops', en: 'CONX Ops' },
  'nav.dashboard': { ko: '대시보드', en: 'Dashboard' },
  'nav.links': { ko: '링크 관리', en: 'Links' },
  'nav.profile': { ko: '프로필 설정', en: 'Profile' },
  'nav.design': { ko: '디자인', en: 'Design' },
  'nav.publicPage': { ko: '공개 페이지 →', en: 'Public Page →' },
  'nav.logout': { ko: '로그아웃', en: 'Logout' },
  'nav.saved': { ko: '✓ 저장됨', en: '✓ Saved' },

  // Login
  'login.title': { ko: 'Ops 관리 로그인', en: 'Ops Admin Login' },
  'login.email': { ko: '이메일', en: 'Email' },
  'login.password': { ko: '비밀번호', en: 'Password' },
  'login.submit': { ko: '로그인', en: 'Login' },
  'login.loading': { ko: '확인 중...', en: 'Checking...' },
  'login.error': { ko: '이메일 또는 비밀번호가 올바르지 않습니다.', en: 'Invalid email or password.' },

  // Profile
  'profile.title': { ko: '프로필 설정', en: 'Profile Settings' },
  'profile.logo': { ko: '로고', en: 'Logo' },
  'profile.textLogo': { ko: '텍스트 로고', en: 'Text Logo' },
  'profile.uploadImage': { ko: '이미지 업로드', en: 'Upload Image' },
  'profile.uploading': { ko: '업로드 중...', en: 'Uploading...' },
  'profile.remove': { ko: '제거', en: 'Remove' },
  'profile.handle': { ko: '핸들', en: 'Handle' },
  'profile.bio': { ko: '소개 문구', en: 'Bio' },
  'profile.save': { ko: '저장', en: 'Save' },
  'profile.saving': { ko: '저장 중...', en: 'Saving...' },

  // Social
  'social.title': { ko: '소셜 아이콘 바', en: 'Social Icon Bar' },
  'social.label': { ko: '레이블', en: 'Label' },
  'social.add': { ko: '+ 소셜 추가', en: '+ Add Social' },

  // Sections
  'sections.title': { ko: '섹션 & 링크', en: 'Sections & Links' },
  'sections.dragHint': { ko: '드래그로 순서 변경', en: 'Drag to reorder' },
  'sections.addSection': { ko: '+ 섹션 추가', en: '+ Add Section' },
  'sections.deleteSection': { ko: '섹션 삭제', en: 'Delete Section' },
  'sections.addLink': { ko: '+ 링크 추가', en: '+ Add Link' },
  'sections.saveAll': { ko: '모두 저장', en: 'Save All' },
  'sections.sectionName': { ko: '섹션 이름', en: 'Section Name' },
  'sections.icon': { ko: '아이콘', en: 'Icon' },
  'sections.titleCol': { ko: '타이틀', en: 'Title' },
  'sections.subtitle': { ko: '서브타이틀', en: 'Subtitle' },
  'sections.newTab': { ko: '새탭', en: 'Tab' },
  'sections.visible': { ko: '표시', en: 'Show' },

  // Icon Cell
  'icon.text': { ko: '텍스트', en: 'Text' },
  'icon.image': { ko: '이미지', en: 'Image' },
  'icon.device': { ko: '디바이스', en: 'Device' },
  'icon.imageUrl': { ko: '이미지 URL', en: 'Image URL' },

  // Design
  'design.title': { ko: '디자인 설정', en: 'Design Settings' },
  'design.fonts': { ko: '폰트', en: 'Fonts' },
  'design.spacing': { ko: '간격', en: 'Spacing' },
  'design.font': { ko: '폰트', en: 'Font' },
  'design.size': { ko: '크기', en: 'Size' },
  'design.preview': { ko: '미리보기', en: 'Preview' },
  'design.handle': { ko: '핸들 (이름)', en: 'Handle (Name)' },
  'design.bio': { ko: '바이오 (소개)', en: 'Bio' },
  'design.sectionTitle': { ko: '섹션 제목', en: 'Section Title' },
  'design.linkTitle': { ko: '링크 제목', en: 'Link Title' },
  'design.linkSubtitle': { ko: '링크 부제목', en: 'Link Subtitle' },
  'design.socialBar': { ko: '소셜 바', en: 'Social Bar' },
  'design.headerBottom': { ko: '헤더 아래 간격', en: 'Header Bottom Gap' },
  'design.socialBottom': { ko: '소셜 바 아래 간격', en: 'Social Bar Bottom Gap' },
  'design.sectionGap': { ko: '섹션 간 간격', en: 'Section Gap' },
  'design.linkHeight': { ko: '링크 카드 높이', en: 'Link Card Height' },
  'design.contentPadding': { ko: '좌우 여백', en: 'Side Padding' },

  // Common
  'common.save': { ko: '저장', en: 'Save' },
  'common.saving': { ko: '저장 중...', en: 'Saving...' },
  'common.loading': { ko: '로딩 중...', en: 'Loading...' },
  'common.refresh': { ko: '새로고침', en: 'Refresh' },
  'common.refreshing': { ko: '새로고침 중...', en: 'Refreshing...' },

  // Dashboard — chart
  'dash.chart.title': { ko: '분석', en: 'Analytics' },
  'dash.chart.lastDays': { ko: '최근 {n}일', en: 'Last {n} Days' },
  'dash.chart.totalEvents': { ko: '전체 이벤트', en: 'total events' },
  'dash.chart.links': { ko: '링크', en: 'Links' },
  'dash.chart.socials': { ko: '소셜', en: 'Socials' },
  'dash.chart.shares': { ko: '공유', en: 'Shares' },
  'dash.chart.period7': { ko: '7일', en: '7 Days' },
  'dash.chart.period30': { ko: '30일', en: '30 Days' },
  'dash.chart.footer': { ko: '롤링 30일 데이터 · 자동 삭제', en: 'Rolling 30-day window · auto-purged' },

  // Dashboard — stats
  'dash.stats.last30': { ko: '· 최근 30일', en: '· Last 30 Days' },
  'dash.stats.subtitle': { ko: '30일 후 자동 삭제 · URL 기준 그룹 (삭제/재생성에도 유지)', en: 'Data auto-purged after 30 days · Items grouped by URL (survives delete/recreate)' },
  'dash.stats.linkClicks': { ko: '링크 클릭', en: 'Link Clicks' },
  'dash.stats.socialClicks': { ko: '소셜 클릭', en: 'Social Clicks' },
  'dash.stats.shares': { ko: '공유', en: 'Shares' },
  'dash.stats.last30days': { ko: '최근 30일', en: 'Last 30 days' },
  'dash.stats.activeLinks': { ko: '활성 링크', en: 'Active Links' },
  'dash.stats.sectionsCount': { ko: '{n}개 섹션', en: '{n} sections' },

  // Dashboard — Top Links
  'dash.topLinks.title': { ko: '인기 링크', en: 'Top Links' },
  'dash.topLinks.subtitle': { ko: 'URL 기준 · 삭제/재생성 통합', en: 'By URL · combines delete/recreate' },
  'dash.topLinks.empty': { ko: '아직 링크 클릭 없음', en: 'No link clicks yet' },
  'dash.col.link': { ko: '링크', en: 'Link' },
  'dash.col.url': { ko: 'URL', en: 'URL' },
  'dash.col.clicks': { ko: '클릭', en: 'Clicks' },
  'dash.col.share': { ko: '비율', en: 'Share' },

  // Dashboard — Top Socials
  'dash.topSocials.title': { ko: '인기 소셜', en: 'Top Socials' },
  'dash.topSocials.subtitle': { ko: '소셜 아이콘 바 클릭', en: 'Social icon bar clicks' },
  'dash.topSocials.empty': { ko: '아직 소셜 클릭 없음', en: 'No social clicks yet' },
  'dash.col.social': { ko: '소셜', en: 'Social' },

  // Dashboard — Share Breakdown
  'dash.share.title': { ko: '공유 상세', en: 'Share Breakdown' },
  'dash.share.subtitle': { ko: '플랫폼별 (Share 버튼에서)', en: 'By platform (from Share button)' },
  'dash.share.empty': { ko: '아직 공유 없음', en: 'No shares yet' },

  // Dashboard — All-time
  'dash.allTime.title': { ko: '전체 누적 링크 클릭', en: 'All-time Link Counts' },
  'dash.allTime.subtitle': { ko: '누적 카운터 (기간 제한 없음)', en: 'Cumulative counter (not time-bound)' },
  'dash.col.section': { ko: '섹션', en: 'Section' },
  'dash.col.status': { ko: '상태', en: 'Status' },
  'dash.status.hidden': { ko: '숨김', en: 'Hidden' },
  'dash.status.visible': { ko: '표시', en: 'Visible' },
} as const

export type TranslationKey = keyof typeof translations

export function t(key: TranslationKey, locale: Locale): string {
  return translations[key]?.[locale] ?? key
}

export const LOCALES: { value: Locale; label: string }[] = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'EN' },
]
