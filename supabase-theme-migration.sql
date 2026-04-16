-- theme_settings 테이블 생성
-- Supabase Dashboard > SQL Editor 에서 실행하세요

CREATE TABLE IF NOT EXISTS theme_settings (
  id          INT PRIMARY KEY DEFAULT 1,
  settings    JSONB NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- 기본 행 삽입
INSERT INTO theme_settings (id, settings) VALUES (1, '{}')
ON CONFLICT (id) DO NOTHING;

-- RLS 활성화
ALTER TABLE theme_settings ENABLE ROW LEVEL SECURITY;

-- 누구나 읽기 가능 (공개 페이지에서 사용)
CREATE POLICY "public_read_theme" ON theme_settings
  FOR SELECT USING (true);

-- service_role만 쓰기 가능 (API route에서 supabaseAdmin 사용)
CREATE POLICY "service_write_theme" ON theme_settings
  FOR ALL USING (true) WITH CHECK (true);
