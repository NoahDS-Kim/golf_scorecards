# Golf Scorecards

골프 스코어카드를 AI로 자동 인식하고 기록·관리하는 웹 앱입니다.

## 주요 기능

- **AI 스코어카드 인식** — 스코어카드 사진을 업로드하면 Claude AI(OCR)가 자동으로 플레이어·홀별 점수를 추출
- **라운드 관리** — 라운드 생성, 조회, 삭제
- **플레이어 관리** — 플레이어 등록 및 통계 조회
- **코스 관리** — 골프 코스 등록
- **반응형 UI** — 모바일/데스크탑 모두 지원

## 기술 스택

| 분류 | 기술 |
|------|------|
| Frontend | Next.js 16, React, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes (App Router) |
| Database | Supabase (PostgreSQL) |
| AI/OCR | Anthropic Claude API (claude-opus-4-6) |

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 아래 값을 입력합니다.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ANTHROPIC_API_KEY=your_anthropic_api_key
ADMIN_DELETE_PIN=your_admin_pin
```

### 3. Supabase 테이블 설정

`supabase/` 폴더의 마이그레이션 파일을 Supabase SQL 에디터에서 실행합니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인

## 프로젝트 구조

```
app/
├── api/          # API 라우트 (rounds, players, courses, ocr)
├── rounds/       # 라운드 목록·상세·신규 페이지
├── players/      # 플레이어 관리 페이지
├── courses/      # 코스 관리 페이지
components/       # 공유 컴포넌트 (NewRoundForm 등)
lib/              # Supabase 클라이언트
types/            # TypeScript 타입 정의
supabase/         # DB 마이그레이션
```
