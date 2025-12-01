# Next.js + Hono 풀스택 프로젝트

## 📋 프로젝트 개요

이 프로젝트는 Next.js를 프론트엔드 프레임워크로, Hono를 백엔드 API 프레임워크로 사용하는 풀스택 애플리케이션입니다. 모던 웹 개발 스택을 활용하여 확장 가능하고 유지보수가 용이한 애플리케이션을 구축합니다.

## 🔄 백엔드 분리 가이드

백엔드만 별도의 프로젝트로 분리가 필요한 경우, 다음 단계를 따라 진행하세요:

1. **필요한 디렉토리 복사**
   - `src/lib/hono/` 디렉토리를 새로운 프로젝트로 복사
   - `src/lib/server/` 디렉토리를 새로운 프로젝트로 복사
   - `src/auth/auth.ts` 파일을 새로운 프로젝트로 복사
   - `prisma/` 디렉토리를 새로운 프로젝트로 복사
   - `prisma.config.ts` 파일을 새로운 프로젝트로 복사

2. **엔트리 포인트 생성**
   - 새로운 프로젝트의 루트에 `index.ts` 또는 `main.ts` 파일 생성
   - `src/app/api/[...route]/route.ts` 파일의 내용을 복사하여 붙여넣기
   - Next.js 관련 코드(`handle` from `hono/vercel`)를 Hono 서버 실행 코드로 변경

3. **의존성 설치**
   - 새로운 프로젝트에서 필요한 패키지 설치 (hono, prisma, better-auth 등)
   - 환경 변수 설정 파일 복사
   - `prisma generate` 명령어 실행하여 Prisma 클라이언트 생성

이렇게 하면 백엔드 로직을 독립적인 서버로 분리할 수 있습니다.

## 🛠 기술 스택

### 프론트엔드
- **Next.js 16** - React 기반 풀스택 프레임워크 (App Router)
- **React 19** - UI 라이브러리
- **TypeScript** - 타입 안정성
- **Tailwind CSS 4** - 유틸리티 우선 CSS 프레임워크
- **Shadcn/ui** - 접근성 높은 UI 컴포넌트 라이브러리
- **TanStack Query** - 서버 상태 관리 및 데이터 페칭
- **React Hook Form** - 폼 관리
- **Zod** - 스키마 검증

### 백엔드
- **Hono 4** - 빠르고 가벼운 웹 프레임워크
- **Better Auth** - 인증 및 세션 관리
- **Prisma** - ORM (PostgreSQL)
- **PostgreSQL** - 관계형 데이터베이스

### 인프라 & 도구
- **Docker Compose** - 로컬 개발 환경
- **AWS S3** - 파일 스토리지
- **Biome** - 린터 및 포매터
- **bcrypt-ts** - 비밀번호 해싱

## 🚀 시작하기

### 필수 요구사항

- Node.js 20 이상
- pnpm (권장) 또는 npm, yarn
- Docker & Docker Compose (로컬 DB 사용 시)

### 설치 및 실행

1. **의존성 설치**
```bash
pnpm install
```

2. **환경 변수 설정**
`.env` 파일을 생성하고 필요한 환경 변수를 설정하세요. (`env.example` 파일을 참고하세요)

3. **데이터베이스 실행**
```bash
docker-compose up -d
```

4. **Prisma 마이그레이션 실행**
```bash
pnpm prisma migrate dev
```

5. **Prisma 클라이언트 생성**
```bash
pnpm prisma generate
```

6. **개발 서버 실행**
```bash
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 📁 프로젝트 구조

```
ddubi-point/
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/                 # API 라우트 (Hono)
│   │   │   └── [...route]/         # Hono 핸들러
│   │   ├── layout.tsx           # 루트 레이아웃
│   │   └── page.tsx             # 홈 페이지
│   ├── auth/                  # 인증 설정
│   │   ├── auth.ts              # Better Auth 설정
│   │   └── auth-client.ts       # 클라이언트 인증 유틸
│   ├── components/            # React 컴포넌트
│   │   ├── ui/                  # Shadcn/ui 기반 컴포넌트
│   │   └── custom-ui/           # 커스텀 UI 컴포넌트
│   ├── lib/                   # 라이브러리 및 유틸리티
│   │   ├── hono/                # Hono 설정 및 미들웨어
│   │   │   ├── core/               # Hono 팩토리 및 핸들러
│   │   │   └── shared/               # 공유 유틸리티
│   │   ├── s3-service/          # AWS S3 서비스
│   │   ├── server/              # 서버 전용 유틸리티
│   │   └── tanstack-query/      # TanStack Query 설정
│   ├── utils/                 # 유틸리티 함수
│   └── generated/             # Prisma Client로 생성된 파일 (ignore 처리)
│       └── prisma/
├── prisma/                    # Prisma 설정
│   ├── schema.prisma          # 스키마 파일
│   └── models/                  # 모델 파일
├── public/                    # 정적 파일
├── database/                  # 로컬 PostgreSQL 데이터 (ignore 처리) (Docker)
├── docker-compose.yaml        # Docker Compose 설정 파일
└── next.config.ts             # Next.js 설정 파일
```

## 🔧 주요 기능

### API 라우팅 (Hono)
- `/api/*` 경로로 모든 API 요청 처리
- 미들웨어 기반 아키텍처 (로깅, 세션, CORS, 에러 핸들링)
- 타입 안전한 API 엔드포인트

### 인증 시스템
- Better Auth를 활용한 이메일/비밀번호 인증
- 세션 관리 및 쿠키 기반 인증

### 데이터베이스
- Prisma ORM을 통한 타입 안전한 데이터베이스 접근
- PostgreSQL 데이터베이스
- 마이그레이션 관리

### 파일 스토리지
- AWS S3 통합
- Presigned URL을 통한 안전한 파일 업로드/다운로드

## 📝 스크립트

```bash
# 개발 서버 실행
pnpm dev

# 프로덕션 빌드
pnpm build

# 프로덕션 서버 실행
pnpm start

# 린트 검사
pnpm lint

# 코드 포맷팅
pnpm format
```

## 🏗 아키텍처

### 프론트엔드
- **App Router**: Next.js 16의 최신 라우팅 시스템
- **Server Components**: 기본적으로 서버 컴포넌트 사용
- **Client Components**: 상호작용이 필요한 경우에만 클라이언트 컴포넌트 사용

### 백엔드
- **Hono Factory**: 미들웨어와 에러 핸들러를 포함한 Hono 앱 팩토리
- **미들웨어 체인**: 로깅 → 세션 → CORS → 에러 핸들링 순서로 처리
- **타입 안전성**: TypeScript와 Zod를 통한 엔드투엔드 타입 안전성

## 🔒 보안

- 비밀번호는 bcrypt를 사용하여 해싱
- 세션 쿠키는 `sameSite: "none"`, `secure: true` 설정
- 환경 변수를 통한 민감 정보 관리
- CORS 정책 적용
