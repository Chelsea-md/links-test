# CONX Links

CONX 공식 링크 페이지 + Ops 관리 패널

---

## 기술 스택

| 역할 | 기술 |
|---|---|
| 프레임워크 | Next.js 14 (App Router) |
| 데이터베이스 | Supabase (PostgreSQL) |
| 인증 | NextAuth.js (Credentials) |
| 스타일 | Tailwind CSS + CSS Variables |
| 배포 | Vercel (권장) |

---

## 페이지 구조

```
/              → 공개 링크 페이지 (누구나 접근)
/admin/login   → 관리자 로그인
/admin/dashboard → Ops 관리 패널 (로그인 필요)
```

---

## 세팅 순서

### 1. Supabase 프로젝트 생성

1. [supabase.com](https://supabase.com) 에서 새 프로젝트 생성
2. SQL Editor 에서 `supabase-schema.sql` 전체 실행
3. Storage > New Bucket > 이름: `icons`, **Public** 체크 후 생성
4. Project Settings > API 에서 아래 세 값 복사:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. 환경변수 설정

`.env.example` 을 복사해서 `.env.local` 생성:

```bash
cp .env.example .env.local
```

각 값을 채워넣습니다.

**ADMIN_PASSWORD_HASH 생성 방법:**
```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('원하는비밀번호', 12))"
```
출력된 해시값을 `ADMIN_PASSWORD_HASH` 에 넣습니다.

**NEXTAUTH_SECRET 생성:**
```bash
openssl rand -base64 32
```

### 3. 로컬 실행

```bash
npm install
npm run dev
```

- 공개 페이지: http://localhost:3000
- 관리자: http://localhost:3000/admin/login

### 4. Vercel 배포

```bash
npm install -g vercel
vercel
```

Vercel 대시보드 > Settings > Environment Variables 에서
`.env.local` 의 모든 값을 그대로 추가합니다.

**`NEXTAUTH_URL` 은 실제 배포 도메인으로 변경:**
```
NEXTAUTH_URL=https://yourdomain.com
```

### 5. 도메인 연결 (사내 개발팀)

Vercel 대시보드 > Domains 에서 원하는 도메인 추가 후
DNS 설정을 개발팀에 전달합니다.

**공개 페이지**: `conx.link` (또는 원하는 도메인)
**Ops 어드민**: 동일 도메인의 `/admin/dashboard` 경로 사용
(또는 별도 서브도메인 `ops.conx.link` 에 별도 배포 가능)

---

## 초기 콘텐츠 입력

배포 후 `/admin/dashboard` 로 접속해서:

1. **프로필 설정** 탭 → 핸들, 소개, 로고 설정
2. **링크 관리** 탭 → 소셜 아이콘 바 설정
3. **링크 관리** 탭 → 섹션 추가 후 링크 입력

---

## 파일 구조

```
conx-links/
├── app/
│   ├── page.tsx                    # 공개 링크 페이지
│   ├── layout.tsx
│   ├── globals.css
│   ├── admin/
│   │   ├── layout.tsx              # 인증 가드
│   │   ├── login/page.tsx          # 로그인
│   │   └── dashboard/page.tsx      # Ops 대시보드
│   └── api/
│       ├── auth/[...nextauth]/     # NextAuth
│       ├── profile/                # 프로필 CRUD
│       ├── socials/                # 소셜 CRUD
│       ├── sections/               # 섹션 CRUD
│       ├── links/                  # 링크 CRUD
│       ├── clicks/                 # 클릭 기록
│       └── upload/                 # 이미지 업로드
├── components/
│   ├── public/                     # 공개 페이지 컴포넌트
│   └── admin/                      # Ops 관리 컴포넌트
├── lib/
│   ├── supabase.ts                 # DB 클라이언트
│   └── auth.ts                     # NextAuth 설정
├── types/index.ts                  # TypeScript 타입
├── supabase-schema.sql             # DB 스키마 (1회 실행)
└── .env.example                    # 환경변수 템플릿
```

---

## 비용

| 서비스 | 무료 범위 |
|---|---|
| Supabase | DB 500MB, 월 200만 요청 |
| Vercel | 월 100GB 대역폭 |
| 합계 | **$0** (도메인 제외) |
