# 골프 스코어카드 앱 설치 가이드

## 1. Supabase 설정

### 1-1. Supabase 프로젝트 생성
1. [https://supabase.com](https://supabase.com) 접속 → 무료 계정 생성
2. **New project** 클릭
3. 프로젝트 이름 입력 (예: `golf-scorecards`), 비밀번호 설정, 지역 선택 (Northeast Asia 권장)

### 1-2. 데이터베이스 테이블 생성
1. Supabase 대시보드 좌측 메뉴 **SQL Editor** 클릭
2. `supabase/schema.sql` 파일의 내용을 전체 복사
3. SQL Editor에 붙여넣고 **Run** 클릭

### 1-3. API 키 확인
1. 좌측 메뉴 **Settings** → **API**
2. 아래 두 값 복사:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. Anthropic API 키 발급

1. [https://console.anthropic.com](https://console.anthropic.com) 접속
2. **API Keys** → **Create Key**
3. 생성된 키 복사 → `ANTHROPIC_API_KEY`

---

## 3. 로컬 개발 환경 설정

`.env.local` 파일을 생성하고 아래 내용 입력:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxxxxx...
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxx...
```

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 접속

---

## 4. Vercel 배포 (무료)

### 4-1. GitHub에 코드 올리기
```bash
git init
git add .
git commit -m "초기 커밋"
```
GitHub에 새 저장소 만들고 push

### 4-2. Vercel 배포
1. [https://vercel.com](https://vercel.com) 접속 → GitHub 계정으로 로그인
2. **New Project** → GitHub 저장소 선택
3. **Environment Variables** 에 3개 키 입력:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ANTHROPIC_API_KEY`
4. **Deploy** 클릭

배포 완료 후 `https://your-project.vercel.app` 주소로 접속 가능

---

## 앱 기능 요약

| 페이지 | 경로 | 기능 |
|--------|------|------|
| 리더보드 | `/` | TOP8 평균 순위 |
| 라운딩 목록 | `/rounds` | 전체 라운딩 기록 |
| 새 라운딩 | `/rounds/new` | 사진 업로드 → AI 자동 인식 |
| 라운딩 상세 | `/rounds/[id]` | 홀별 스코어 테이블 |
| 플레이어 | `/players` | 멤버 목록 |
| 플레이어 통계 | `/players/[id]` | 개인 통계 및 기록 |
| 골프장 | `/courses` | 방문 골프장 + 네이버 링크 |
