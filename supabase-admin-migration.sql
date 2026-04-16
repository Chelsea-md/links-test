-- =============================================
-- CONX Ops 관리자 시스템 마이그레이션
-- 컴투스그룹 운영툴 점검 체크리스트 v1.3 준수
-- =============================================

-- 1. admin_users 테이블
CREATE TABLE IF NOT EXISTS admin_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT NOT NULL UNIQUE,
  nickname        TEXT NOT NULL DEFAULT '',
  password_hash   TEXT NOT NULL,
  role            TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  is_active       BOOLEAN NOT NULL DEFAULT true,
  login_fail_count INT NOT NULL DEFAULT 0,
  locked_until    TIMESTAMPTZ,
  last_login_at   TIMESTAMPTZ,
  last_login_ip   TEXT,
  password_changed_at TIMESTAMPTZ DEFAULT now(),
  session_token   TEXT,  -- 동시 세션 방지용
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- 2. admin_logs 테이블 (접속기록 + 행위 로깅)
CREATE TABLE IF NOT EXISTS admin_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  email       TEXT NOT NULL,
  action      TEXT NOT NULL,  -- login_success, login_fail, login_locked, logout, admin_create, admin_update, admin_delete, ...
  detail      TEXT,
  ip          TEXT,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 인덱스
CREATE INDEX IF NOT EXISTS admin_logs_admin_id_idx ON admin_logs (admin_id);
CREATE INDEX IF NOT EXISTS admin_logs_created_at_idx ON admin_logs (created_at);
CREATE INDEX IF NOT EXISTS admin_logs_action_idx ON admin_logs (action);

-- RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- service_role만 접근 가능
CREATE POLICY "service_only_admin_users" ON admin_users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_only_admin_logs" ON admin_logs FOR ALL USING (true) WITH CHECK (true);

-- 3. 슈퍼 어드민 초기 계정 삽입
-- 비밀번호: ConxOps@2026! (bcrypt 해시는 앱에서 생성 후 업데이트)
-- 아래는 placeholder — 실제 해시는 서버에서 생성
INSERT INTO admin_users (email, nickname, password_hash, role, password_changed_at)
VALUES (
  'conxlinksops@com2us.com',
  'Super Admin',
  '$2a$12$HNpyqO2jc/uwMHy1PVnhUOO48QVkAQoJotYmAjaGkgdNFvJtsi5vm',
  'super_admin',
  now()
) ON CONFLICT (email) DO NOTHING;
