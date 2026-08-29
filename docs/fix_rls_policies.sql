-- ============================================================
-- expert_profiles / matchings RLS 정책 재설정
-- "new row violates row-level security policy" 오류 해결용
--
-- 실행 방법: Supabase 대시보드 → SQL Editor → 전체 붙여넣기 → Run
-- 재실행해도 안전합니다 (기존 정책을 지우고 다시 만듭니다).
-- ============================================================

ALTER TABLE expert_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE matchings ENABLE ROW LEVEL SECURITY;

-- expert_profiles: 누구나 조회 가능
DROP POLICY IF EXISTS "Allow public read" ON expert_profiles;
CREATE POLICY "Allow public read" ON expert_profiles
  FOR SELECT USING (true);

-- expert_profiles: 본인 소유 프로필만 생성/수정/삭제 가능
DROP POLICY IF EXISTS "Allow user to manage own profile" ON expert_profiles;
CREATE POLICY "Allow user to manage own profile" ON expert_profiles
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- matchings: 인증된 사용자는 매칭 신청 가능
DROP POLICY IF EXISTS "Allow authenticated to create matching" ON matchings;
CREATE POLICY "Allow authenticated to create matching" ON matchings
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- matchings: 인증된 사용자는 조회 가능 (받은/신청한 매칭 목록에 필요)
DROP POLICY IF EXISTS "Allow authenticated to read matchings" ON matchings;
CREATE POLICY "Allow authenticated to read matchings" ON matchings
  FOR SELECT
  TO authenticated
  USING (true);

-- 확인
SELECT tablename, policyname, cmd, roles FROM pg_policies
WHERE tablename IN ('expert_profiles', 'matchings')
ORDER BY tablename, policyname;
