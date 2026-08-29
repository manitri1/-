# SeniorLink MVP — 최소 프로젝트 계획서 (3시간)

## 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [기술 스택](#기술-스택)
3. [최소 기능 (MoSCoW)](#최소-기능-moscow)
4. [개발 단계 (3시간)](#개발-단계-3시간)
5. [데이터 모델](#데이터-모델)
6. [API 명세 (최소)](#api-명세-최소)
7. [배포](#배포)

---

## 프로젝트 개요

### 목표
은퇴·퇴직한 전문가 프로필을 검색하고 **단일 버튼 매칭 신청**으로 첫 마켓플레이스 증명 (Proof of Concept)

### MVP 범위 (3시간)
- **필수:** 전문가 프로필 등록 → 검색 → 매칭 신청 (3단계)
- **제외:** 프로젝트 진행 추적, 피드백, 복잡한 인증

### 성공 기준
| 항목 | 기준 |
|------|------|
| 로컬 완성 시간 | ≤ 3시간 |
| 기능 동작 | 회원가입 → 프로필 등록 → 검색 → 매칭 신청 |
| 테스트 사용자 | 최소 2명 (전문가 1, 기업 1) |

---

## 기술 스택

| 계층 | 기술 | 용도 |
|------|------|------|
| **Frontend** | React 18 + Vite | UI |
|  | Supabase JS Client | 인증, DB 조회 |
|  | Tailwind CSS | 스타일 |
| **Backend** | Supabase (No Server) | 인증, 데이터베이스, REST API |
| **Database** | PostgreSQL (Supabase) | 프로필, 매칭 저장 |
| **배포** | Vercel (Frontend) | 라이브 서비스 |

### 인증 (최소화)
- **Supabase Auth** 사용 (이메일/비밀번호)
- 별도 백엔드 불필요
- JWT 토큰 자동 관리

---

## 최소 기능 (MoSCoW)

### MUST (필수)
- 회원가입 (전문가 / 기업 이메일)
- 전문가 프로필 입력 (이름, 경력, 기술 3개)
- 전문가 목록 검색 (스킬별)
- 매칭 신청 (1클릭)

### SHOULD (권장)
- 프로필 조회
- 기초 필터링

### COULD / WON'T (나중)
- 프로젝트 추적
- 피드백
- 복잡한 검색 필터

---

## 개발 단계 (3시간)

### Step 1: Supabase 셋업 (30분)
**작업:**
- [ ] Supabase 프로젝트 생성
- [ ] 테이블 생성 (users, expert_profiles, matchings)
- [ ] Auth 설정 (이메일/비밀번호)
- [ ] RLS (Row Level Security) 활성화

### Step 2: Frontend Vite + React (60분)
**작업:**
- [ ] Vite로 React 프로젝트 생성
- [ ] Supabase 클라이언트 설치
- [ ] 기본 레이아웃 (Header, Main, Footer)
- [ ] 회원가입 페이지 (간단 폼)
- [ ] 라우팅 설정

### Step 3: 프로필 관리 (45분)
**작업:**
- [ ] 프로필 등록 폼 (이름, 경력, 기술)
- [ ] Supabase에 저장
- [ ] 프로필 조회 API

### Step 4: 검색 & 매칭 (45분)
**작업:**
- [ ] 전문가 목록 조회 페이지
- [ ] 기술별 필터 (간단 Dropdown)
- [ ] 매칭 신청 버튼 (1클릭)
- [ ] 매칭 데이터 저장

---

## 데이터 모델 (최소)

### Supabase 테이블

#### 1. users (Supabase Auth 자동)
```sql
id (UUID, PK)
email (String)
user_type (Enum: 'expert' | 'company')
created_at (Timestamp)
```

#### 2. expert_profiles
```sql
id (UUID, PK)
user_id (UUID, FK → users.id)
name (String)
skills (Array: ['Backend', 'Frontend', ...])  // JSON
years_of_experience (Int)
created_at (Timestamp)
```

#### 3. matchings
```sql
id (UUID, PK)
expert_id (UUID, FK → expert_profiles.id)
company_email (String)
status (Enum: 'pending' | 'accepted')
created_at (Timestamp)
```

---

## API 명세 (최소)

### 1. 회원가입
**POST `/auth/signup`**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "user_type": "expert" | "company"
}
```
Response: `{ user, session }`

---

### 2. 프로필 등록 (전문가만)
**POST `/expert/profile`**
```json
{
  "name": "김개발",
  "skills": ["Backend", "AWS"],
  "years_of_experience": 10
}
```
Response: `{ id, user_id, name, skills, created_at }`

---

### 3. 전문가 목록 조회
**GET `/expert/search?skill=Backend`**

Response:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "김개발",
      "skills": ["Backend", "AWS"],
      "years_of_experience": 10
    }
  ]
}
```

---

### 4. 매칭 신청 (1클릭)
**POST `/matching/apply`**
```json
{
  "expert_id": "uuid",
  "company_email": "company@example.com"
}
```
Response: `{ id, expert_id, company_email, status, created_at }`

---

## 배포

### Frontend
- **Vercel:** 깃허브 레포 연결 → 자동 배포
- **환경변수:**
  ```
  VITE_SUPABASE_URL=https://your-project.supabase.co
  VITE_SUPABASE_KEY=your-anon-key
  ```

### Backend
- **Supabase RLS 정책:**
  - 인증된 사용자만 프로필 조회
  - 본인 프로필만 수정
  - 누구나 매칭 신청

---

## 완성 체크리스트

- [ ] Supabase 프로젝트 생성 (5분)
- [ ] 테이블 생성 (10분)
- [ ] Vite React 프로젝트 (10분)
- [ ] 회원가입 UI (20분)
- [ ] 프로필 등록 폼 (20분)
- [ ] 검색 페이지 (20분)
- [ ] 매칭 신청 (10분)
- [ ] 스타일링 (20분)
- [ ] 테스트 & 배포 (15분)

**총 소요 시간: 130분 (약 2시간 10분)**

---

**버전:** 1.0 MVP  
**목표 완성:** 3시간 이내  
**업데이트:** 2024-08-29
