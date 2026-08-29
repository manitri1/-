# SeniorLink MVP — Frontend

은퇴·퇴직한 전문가와 단기 프로젝트가 필요한 기업을 연결하는 마켓플레이스 플랫폼.

## 🚀 Quick Start

### 1. 환경변수 설정

```bash
cp .env.example .env.local
```

`.env.local`에 Supabase 정보 추가:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 2. 의존성 설치

```bash
npm install
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 열기

### 4. 프로덕션 빌드

```bash
npm run build
```

---

## 📋 기능

### ✅ 완성된 기능

1. **인증 (Authentication)**
   - 회원가입 (전문가 / 기업)
   - 로그인 / 로그아웃
   - 세션 관리

2. **전문가 프로필 (Expert Profile)**
   - 프로필 등록/수정
   - 기술 스킬 입력 (최대 3개)
   - 경력 연수 저장

3. **전문가 검색 (Search Experts)**
   - 기술별 필터링
   - 전문가 목록 조회
   - 1-클릭 매칭 신청

4. **매칭 (Matching)**
   - 매칭 신청
   - 상태 추적 (pending / accepted)

---

## 📂 프로젝트 구조

```
src/
├── main.jsx                 # React 진입점
├── App.jsx                  # 메인 앱 (인증 상태 관리)
├── App.css                  # 글로벌 스타일
├── index.css                # 글로벌 CSS
├── lib/
│   └── supabaseClient.js    # Supabase 클라이언트
├── pages/
│   ├── Auth.jsx             # 로그인/회원가입 페이지
│   └── Dashboard.jsx        # 메인 대시보드
└── components/
    ├── ExpertProfile.jsx    # 전문가 프로필 관리
    └── SearchExperts.jsx    # 전문가 검색 & 매칭
```

---

## 🔧 기술 스택

- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Backend:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **ORM:** Supabase JS Client

---

## 📦 의존성

```json
{
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "@supabase/supabase-js": "^2",
    "tailwindcss": "^3"
  },
  "devDependencies": {
    "vite": "^5",
    "@vitejs/plugin-react": "^4",
    "postcss": "^8",
    "autoprefixer": "^10"
  }
}
```

---

## 🗄️ Supabase 테이블

### users (Supabase Auth 자동)
```
id (UUID)
email (String)
user_type ('expert' | 'company')
created_at (Timestamp)
```

### expert_profiles
```
id (UUID)
user_id (UUID) → users.id
name (String)
skills (Array: String[])
years_of_experience (Int)
created_at (Timestamp)
updated_at (Timestamp)
```

### matchings
```
id (UUID)
expert_id (UUID) → expert_profiles.id
company_email (String)
status ('pending' | 'accepted' | 'rejected')
created_at (Timestamp)
updated_at (Timestamp)
```

---

## 📝 사용 방법

### 1. 전문가로 가입

1. "회원가입" 클릭
2. 사용자 타입: "전문가" 선택
3. 이메일 / 비밀번호 입력
4. "회원가입" 클릭
5. 프로필 입력 페이지에서:
   - 이름
   - 경력 연수
   - 주요 기술 (최소 1개)
6. "프로필 저장" 클릭

### 2. 기업으로 가입

1. "회원가입" 클릭
2. 사용자 타입: "기업" 선택
3. 이메일 / 비밀번호 입력
4. "회원가입" 클릭
5. "전문가 검색" 페이지에서:
   - 기술별 필터 입력 (선택)
   - 전문가 목록 조회
   - "매칭 신청" 버튼 클릭

---

## 🚀 배포 (Vercel)

### 1. GitHub에 푸시

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Vercel 연결

1. https://vercel.com 방문
2. GitHub 레포 선택
3. "Deploy" 클릭
4. 환경변수 설정:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

---

## 🐛 트러블슈팅

### Supabase 연결 오류

```
Missing Supabase environment variables
```

→ `.env.local`에 Supabase URL과 Key 추가

### 프로필 저장 오류

```
user_id violation
```

→ Supabase RLS 정책 확인 (docs/Supabase_Setup.md 참고)

---

## 📞 지원

질문이나 버그 보고: GitHub Issues

---

**버전:** 1.0 MVP  
**마지막 업데이트:** 2024-08-29  
**상태:** ✅ 기본 기능 완성, 테스트 준비 중
