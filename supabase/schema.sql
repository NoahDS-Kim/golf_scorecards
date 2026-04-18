-- =============================================
-- 골프 스코어카드 DB 스키마
-- Supabase SQL Editor에서 실행하세요
-- =============================================

-- 플레이어
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 골프장
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT,
  naver_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 라운딩
CREATE TABLE IF NOT EXISTS rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
  played_at DATE NOT NULL,
  notes TEXT,
  photo_url TEXT,
  par_per_hole INTEGER[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 라운딩별 플레이어 스코어
CREATE TABLE IF NOT EXISTS round_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id UUID NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  hole_scores INTEGER[] NOT NULL DEFAULT '{}',
  total_score INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(round_id, player_id)
);

-- 삭제 요청 (이메일 확인 방식)
CREATE TABLE IF NOT EXISTS delete_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id UUID NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- RLS (Row Level Security) - 공개 읽기/쓰기 허용
-- 필요 시 인증 추가 가능
-- =============================================
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE round_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE delete_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_all_players" ON players FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all_courses" ON courses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all_rounds" ON rounds FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all_round_scores" ON round_scores FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all_delete_requests" ON delete_requests FOR ALL USING (true) WITH CHECK (true);

-- =============================================
-- 샘플 데이터 (선택)
-- =============================================
-- INSERT INTO players (name) VALUES ('김철수'), ('이영희'), ('박민준'), ('최수아');
-- INSERT INTO courses (name, location) VALUES ('레이크사이드CC', '경기 용인'), ('남서울CC', '경기 성남');
