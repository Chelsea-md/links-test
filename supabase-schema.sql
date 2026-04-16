-- ============================================
-- CONX Links - Supabase Schema
-- Supabase SQL Editor 에서 순서대로 실행하세요
-- ============================================

-- 1. profiles
create table if not exists profiles (
  id          int primary key default 1,
  handle      text not null default '@Official_CONX',
  bio         text not null default 'CONX, your trust-based mainnet for culture & finance.',
  logo_text   text not null default 'CX',
  logo_url    text,
  updated_at  timestamptz default now()
);

-- 초기 데이터
insert into profiles (id, handle, bio, logo_text)
values (1, '@Official_CONX', 'CONX, your trust-based mainnet for culture & finance.', 'CX')
on conflict (id) do nothing;

-- 2. socials
create table if not exists socials (
  id          uuid primary key default gen_random_uuid(),
  label       text not null default '',
  url         text not null default '#',
  icon_text   text not null default '',
  icon_url    text,
  icon_mode   text not null default 'text' check (icon_mode in ('text','img')),
  sort_order  int not null default 0
);

-- 3. sections
create table if not exists sections (
  id          uuid primary key default gen_random_uuid(),
  title       text not null default 'New Section',
  sort_order  int not null default 0
);

-- 4. links
create table if not exists links (
  id          uuid primary key default gen_random_uuid(),
  section_id  uuid references sections(id) on delete cascade,
  title       text not null default '',
  subtitle    text,
  url         text not null default '#',
  icon_text   text not null default '',
  icon_url    text,
  icon_mode   text not null default 'text' check (icon_mode in ('text','img')),
  sort_order  int not null default 0,
  click_count int not null default 0
);

-- 5. clicks (로그 테이블)
create table if not exists clicks (
  id          uuid primary key default gen_random_uuid(),
  link_id     uuid references links(id) on delete cascade,
  clicked_at  timestamptz default now()
);

-- 6. click_count 증가 함수
create or replace function increment_click_count(p_link_id uuid)
returns void as $$
  update links set click_count = click_count + 1 where id = p_link_id;
$$ language sql security definer;

-- 7. RLS (Row Level Security) 설정
alter table profiles  enable row level security;
alter table socials   enable row level security;
alter table sections  enable row level security;
alter table links     enable row level security;
alter table clicks    enable row level security;

-- 공개 읽기 (anon key로 접근 가능)
create policy "public read profiles"  on profiles  for select using (true);
create policy "public read socials"   on socials   for select using (true);
create policy "public read sections"  on sections  for select using (true);
create policy "public read links"     on links     for select using (true);

-- 클릭 기록 (anon도 insert 가능)
create policy "public insert clicks"  on clicks    for insert with check (true);

-- service_role 은 RLS 우회하므로 별도 정책 불필요

-- 8. Storage 버킷 (아이콘 이미지용)
-- Supabase 대시보드 > Storage > New bucket
-- 이름: icons, Public 버킷으로 설정


-- ============================================
-- 보안 강화 추가 설정
-- ============================================

-- 클릭 로그: 오래된 데이터 자동 삭제 (90일 이상)
-- Supabase pg_cron 확장 활성화 후 사용
-- SELECT cron.schedule('delete-old-clicks', '0 2 * * *', 
--   'DELETE FROM clicks WHERE clicked_at < now() - interval ''90 days''');

-- 링크 URL에 javascript: 프로토콜 금지
ALTER TABLE links ADD CONSTRAINT links_url_safe
  CHECK (url = '#' OR url ~ '^https?://');

ALTER TABLE socials ADD CONSTRAINT socials_url_safe
  CHECK (url = '#' OR url ~ '^https?://');

-- 섹션 타이틀 길이 제한
ALTER TABLE sections ADD CONSTRAINT sections_title_length CHECK (length(title) <= 100);

-- 링크 타이틀 길이 제한  
ALTER TABLE links ADD CONSTRAINT links_title_length CHECK (length(title) <= 200);

-- 아이콘 모드 enum 제약 (이미 있지만 확인)
-- icon_mode CHECK는 테이블 생성 시 이미 적용됨

-- 최대 섹션 수 제한 함수 (100개 초과 방지)
CREATE OR REPLACE FUNCTION check_section_limit()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM sections) >= 100 THEN
    RAISE EXCEPTION 'Maximum 100 sections allowed';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_section_limit
  BEFORE INSERT ON sections
  FOR EACH ROW EXECUTE FUNCTION check_section_limit();

-- 섹션당 최대 링크 수 제한 (500개 초과 방지)
CREATE OR REPLACE FUNCTION check_link_limit()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM links WHERE section_id = NEW.section_id) >= 500 THEN
    RAISE EXCEPTION 'Maximum 500 links per section allowed';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_link_limit
  BEFORE INSERT ON links
  FOR EACH ROW EXECUTE FUNCTION check_link_limit();


-- ============================================
-- Phase 1 마이그레이션
-- ============================================

-- 링크 표시/숨김 (Phase 1)
ALTER TABLE links
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true;

-- 링크 새 탭 여부 (Phase 1)
ALTER TABLE links
  ADD COLUMN IF NOT EXISTS open_in_new_tab BOOLEAN NOT NULL DEFAULT true;


-- ============================================
-- Phase 1 스키마 추가
-- ============================================

-- links 테이블에 Phase 1 컬럼 추가
ALTER TABLE links ADD COLUMN IF NOT EXISTS visible boolean NOT NULL DEFAULT true;
ALTER TABLE links ADD COLUMN IF NOT EXISTS new_tab boolean NOT NULL DEFAULT true;

-- clicks 테이블에 날짜별 집계를 위한 인덱스
CREATE INDEX IF NOT EXISTS clicks_clicked_at_idx ON clicks (clicked_at);
CREATE INDEX IF NOT EXISTS clicks_link_id_idx ON clicks (link_id);

-- 날짜별 클릭 집계 뷰 (애널리틱스 차트용)
CREATE OR REPLACE VIEW clicks_by_day AS
  SELECT
    link_id,
    DATE(clicked_at) AS day,
    COUNT(*) AS count
  FROM clicks
  GROUP BY link_id, DATE(clicked_at);

-- 시간별 클릭 집계 뷰 (오늘 시간대별 차트용)
CREATE OR REPLACE VIEW clicks_by_hour AS
  SELECT
    link_id,
    DATE_TRUNC('hour', clicked_at) AS hour,
    COUNT(*) AS count
  FROM clicks
  WHERE clicked_at >= CURRENT_DATE
  GROUP BY link_id, DATE_TRUNC('hour', clicked_at);
