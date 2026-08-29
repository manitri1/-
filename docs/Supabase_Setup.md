# Supabase 셋업 가이드

## 1단계: Supabase 프로젝트 생성 (5분)

### 1-1. Supabase 가입/로그인
- https://supabase.com 방문
- GitHub 로그인 또는 이메일 회원가입
- "Create new project" 클릭

### 1-2. 프로젝트 설정
```
프로젝트명: seniorlink-mvp
Region: 지역 선택 (기본값 OK)
Database Password: 복잡한 비밀번호 설정 (저장 필수!)
```

### 1-3. 프로젝트 생성 완료 대기
- ~2분 대기 (프로젝트 초기화)
- "Your new project is ready"가 보이면 완료

---

## 2단계: 테이블 생성 (10분)

### 2-1. SQL Editor에서 테이블 생성

Supabase 대시보드 → SQL Editor → "New Query" 클릭

```sql
-- 1. users 테이블 (Supabase Auth와 연결)
-- auth.users와 동기화되므로 별도 생성 불필요

-- 2. expert_profiles 테이블 생성
CREATE TABLE expert_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  skills TEXT[] NOT NULL DEFAULT '{}',
  years_of_experience INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. matchings 테이블 생성
CREATE TABLE matchings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expert_id UUID NOT NULL REFERENCES expert_profiles(id) ON DELETE CASCADE,
  company_email TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 인덱스 생성 (성능 향상)
CREATE INDEX idx_expert_profiles_user_id ON expert_profiles(user_id);
CREATE INDEX idx_matchings_expert_id ON matchings(expert_id);
CREATE INDEX idx_matchings_status ON matchings(status);
```

**실행:** "Run" 버튼 클릭 → "Success" 확인

---

## 3단계: 인증 설정 (5분)

### 3-1. Authentication 설정
Supabase 대시보드 → Authentication → Providers

**Email/Password 활성화 확인:**
- Email Auth 활성화되어 있음 (기본값)
- "Apply" 버튼 클릭 (필요 시)

### 3-2. URL 설정
Authentication → URL Configuration

```
Redirect URL: http://localhost:5173 (로컬 테스트용)
Redirect URL: https://your-domain.vercel.app (나중에 추가)
```

---

## 4단계: Row Level Security (RLS) 활성화 (10분)

### 4-1. RLS 정책 활성화

Supabase 대시보드 → Table Editor

**expert_profiles 테이블:**
- "RLS" 토글 ON
- "New Policy" → "For authenticated users only"

```sql
-- Enable access for authenticated users to see all expert profiles
CREATE POLICY "Allow public read" ON expert_profiles
  FOR SELECT USING (true);

-- Allow users to insert/update their own profile
CREATE POLICY "Allow user to manage own profile" ON expert_profiles
  FOR ALL USING (auth.uid() = user_id);
```

**matchings 테이블:**
```sql
-- Enable access for authenticated users to create matchings
CREATE POLICY "Allow authenticated to create matching" ON matchings
  FOR INSERT WITH CHECK (true);

-- Allow read for authenticated users
CREATE POLICY "Allow authenticated to read matchings" ON matchings
  FOR SELECT USING (true);
```

---

## 5단계: API 키 획득 (5분)

### 5-1. Supabase 키 복사
Supabase 대시보드 → Settings → API

**복사 항목:**
- `SUPABASE_URL` (Project URL)
- `SUPABASE_ANON_KEY` (Anon Public Key)

```
예시:
SUPABASE_URL=https://abcdefgh.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

---

## 체크리스트

- [ ] Supabase 프로젝트 생성
- [ ] 테이블 3개 생성 (expert_profiles, matchings)
- [ ] Auth 설정 완료
- [ ] RLS 정책 활성화
- [ ] API 키 복사 완료

**✅ Supabase 셋업 완료!**

다음 단계: Frontend Vite + React 개발 시작
