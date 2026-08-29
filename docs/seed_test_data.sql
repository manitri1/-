-- ============================================================
-- SeniorLink MVP — 테스트 시드 데이터
--
-- 실행 방법: Supabase 대시보드 → SQL Editor → New Query → 전체 붙여넣기 → Run
-- (SQL Editor는 postgres 권한으로 실행되므로 RLS 정책에 막히지 않습니다)
--
-- ⚠️ 실행 전에: manitri+expert@naver.com / manitri+company@naver.com 테스트
--    계정을 앱의 "전문가로 로그인" / "기업으로 로그인" 버튼으로 한 번씩
--    먼저 만들어두세요 (3번 블록이 그 계정에 프로필을 연결합니다).
--
-- ⚠️ expert_profiles.user_id → auth.users FK를 임시로 완화합니다.
--    가짜 전문가 30명은 실제 auth 계정 없이 무작위 UUID로 생성되기 때문입니다.
--    운영 배포 전 정리 방법은 파일 맨 아래 주석 참고.
-- ============================================================

-- 1) FK 제약 임시 해제 (제약 이름이 달라도 안전하게 찾아서 제거)
DO $$
DECLARE
  con_name text;
BEGIN
  SELECT conname INTO con_name
  FROM pg_constraint
  WHERE conrelid = 'public.expert_profiles'::regclass
    AND contype = 'f'
    AND confrelid = 'auth.users'::regclass;

  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE expert_profiles DROP CONSTRAINT %I', con_name);
  END IF;
END $$;

-- 2) 은퇴 전문가 30명 시드
INSERT INTO expert_profiles (user_id, name, skills, years_of_experience) VALUES
  (gen_random_uuid(), '김도현', ARRAY['IT전략','ERP도입'], 22),
  (gen_random_uuid(), '이정민', ARRAY['마케팅전략','브랜드관리'], 18),
  (gen_random_uuid(), '박성호', ARRAY['재무회계','원가관리'], 25),
  (gen_random_uuid(), '최윤아', ARRAY['생산관리','품질관리(6시그마)'], 20),
  (gen_random_uuid(), '정재현', ARRAY['인사조직관리','노무관리'], 16),
  (gen_random_uuid(), '한지수', ARRAY['영업기획','해외영업'], 19),
  (gen_random_uuid(), '오민석', ARRAY['물류SCM','구매조달'], 21),
  (gen_random_uuid(), '강수진', ARRAY['법무자문','특허/지식재산'], 17),
  (gen_random_uuid(), '윤태영', ARRAY['공장자동화','스마트팩토리'], 24),
  (gen_random_uuid(), '임하은', ARRAY['반도체공정','품질관리(6시그마)'], 23),
  (gen_random_uuid(), '조성민', ARRAY['자동차부품','생산관리'], 27),
  (gen_random_uuid(), '서지훈', ARRAY['화학공정','안전보건관리'], 20),
  (gen_random_uuid(), '문경아', ARRAY['식품안전(HACCP)','품질관리(6시그마)'], 15),
  (gen_random_uuid(), '배준호', ARRAY['건설관리','플랜트엔지니어링'], 30),
  (gen_random_uuid(), '신유리', ARRAY['데이터분석','디지털마케팅'], 12),
  (gen_random_uuid(), '권도윤', ARRAY['IT전략','데이터분석'], 14),
  (gen_random_uuid(), '홍서연', ARRAY['고객서비스(CS)','영업기획'], 13),
  (gen_random_uuid(), '황민준', ARRAY['R&D기획','특허/지식재산'], 26),
  (gen_random_uuid(), '안소희', ARRAY['수출입통관','해외영업'], 18),
  (gen_random_uuid(), '유재원', ARRAY['안전보건관리','생산관리'], 22),
  (gen_random_uuid(), '송민재', ARRAY['ERP도입','재무회계'], 19),
  (gen_random_uuid(), '전은비', ARRAY['브랜드관리','디지털마케팅'], 11),
  (gen_random_uuid(), '고준영', ARRAY['공장자동화','품질관리(6시그마)'], 28),
  (gen_random_uuid(), '남예진', ARRAY['인사조직관리','노무관리'], 20),
  (gen_random_uuid(), '심지훈', ARRAY['플랜트엔지니어링','안전보건관리'], 31),
  (gen_random_uuid(), '차수빈', ARRAY['물류SCM','수출입통관'], 16),
  (gen_random_uuid(), '표동욱', ARRAY['자동차부품','스마트팩토리'], 25),
  (gen_random_uuid(), '금나영', ARRAY['법무자문','구매조달'], 14),
  (gen_random_uuid(), '방준서', ARRAY['화학공정','R&D기획'], 23),
  (gen_random_uuid(), '설아름', ARRAY['고객서비스(CS)','디지털마케팅'], 10)
ON CONFLICT DO NOTHING;

-- 3) 테스트 전문가 계정(manitri+expert@naver.com)에 프로필 연결
--    해당 이메일 계정이 auth.users에 없으면(아직 로그인 버튼을 안 눌렀으면) 0건 삽입되고 조용히 넘어갑니다.
INSERT INTO expert_profiles (user_id, name, skills, years_of_experience)
SELECT id, '테스트 전문가', ARRAY['IT전략','생산관리'], 15
FROM auth.users
WHERE email = 'manitri+expert@naver.com'
ON CONFLICT (user_id) DO NOTHING;

-- 4) 기업 30곳이 무작위 전문가에게 매칭 신청 (상태 랜덤 혼합)
INSERT INTO matchings (expert_id, company_email, status)
SELECT ep.id, c.company_email, c.status
FROM (VALUES
  ('ceo@daehan-mfg.co.kr','pending'),
  ('hr@brightmarketing.kr','accepted'),
  ('contact@nextfoods.co.kr','pending'),
  ('info@hanwoolplant.co.kr','rejected'),
  ('biz@smartlogis.kr','accepted'),
  ('office@urbanretail.kr','pending'),
  ('sales@kyungin-auto.co.kr','pending'),
  ('admin@greenfactory.co.kr','accepted'),
  ('hr@partners-corp.co.kr','pending'),
  ('ceo@bluewave-tech.kr','rejected'),
  ('contact@sunrise-chem.co.kr','pending'),
  ('info@hanaconstruction.co.kr','accepted'),
  ('biz@dataforge.kr','pending'),
  ('office@primecare.co.kr','pending'),
  ('hr@growthlab.kr','accepted'),
  ('ceo@ohsung-parts.co.kr','rejected'),
  ('contact@seoulbio.co.kr','pending'),
  ('info@yeonhap-steel.co.kr','pending'),
  ('biz@freshmart.kr','accepted'),
  ('office@apexlogistics.kr','pending'),
  ('hr@northgate-elec.co.kr','rejected'),
  ('ceo@marinetrade.kr','pending'),
  ('contact@goldenharvest.co.kr','accepted'),
  ('info@silverline-tex.co.kr','pending'),
  ('biz@urbanfarm.kr','pending'),
  ('office@coretech-sys.kr','accepted'),
  ('hr@wellness-group.kr','rejected'),
  ('ceo@nexafood.co.kr','pending'),
  ('contact@ecoplast.co.kr','accepted'),
  ('info@brightpath-edu.co.kr','pending')
) AS c(company_email, status)
CROSS JOIN LATERAL (
  SELECT id FROM expert_profiles ORDER BY random() LIMIT 1
) AS ep;

-- 5) 테스트 기업 계정(manitri+company@naver.com)의 신청 내역 (여러 건, 상태 혼합)
INSERT INTO matchings (expert_id, company_email, status)
SELECT id, 'manitri+company@naver.com', s.status
FROM (
  SELECT id, row_number() OVER () AS rn FROM expert_profiles ORDER BY random() LIMIT 5
) e
JOIN (VALUES (1,'pending'), (2,'accepted'), (3,'pending'), (4,'rejected'), (5,'accepted')) AS s(rn, status)
  ON s.rn = e.rn;

-- 6) 테스트 전문가 계정이 받은 매칭 신청 (여러 기업, 상태 혼합)
--    3번에서 프로필이 생성됐을 때만 삽입됩니다.
INSERT INTO matchings (expert_id, company_email, status)
SELECT ep.id, c.company_email, c.status
FROM expert_profiles ep
JOIN (VALUES
  ('hr@partners-corp.co.kr','pending'),
  ('biz@smartlogis.kr','accepted'),
  ('contact@greenfactory.co.kr','pending'),
  ('office@urbanretail.kr','rejected')
) AS c(company_email, status) ON true
WHERE ep.name = '테스트 전문가';

-- ============================================================
-- 확인
-- ============================================================
SELECT '전문가 수' AS label, count(*)::text AS value FROM expert_profiles
UNION ALL
SELECT '매칭 건수', count(*)::text FROM matchings;

-- ============================================================
-- 운영 배포 전 정리 방법 (실서비스로 갈 때):
--   1) 가짜 전문가 삭제:
--      DELETE FROM expert_profiles WHERE user_id NOT IN (SELECT id FROM auth.users);
--   2) FK 제약 복구:
--      ALTER TABLE expert_profiles
--        ADD CONSTRAINT expert_profiles_user_id_fkey
--        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
--      (1번 단계에서 지운 제약 이름이 위와 다를 수 있으나, 새 이름으로 다시 만들면 됩니다)
-- ============================================================
