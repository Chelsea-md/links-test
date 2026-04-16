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
} as const

export type TranslationKey = keyof typeof translations

export function t(key: TranslationKey, locale: Locale): string {
  return translations[key]?.[locale] ?? key
}

export const LOCALES: { value: Locale; label: string }[] = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'EN' },
]
