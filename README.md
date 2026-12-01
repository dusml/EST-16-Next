# EST-16 Next.js 실습

Next.js의 두 가지 라우팅 방식인 **Pages Router**와 **App Router**를 같은 주제로 각각 구현해 보며 비교하는 실습 저장소입니다.

두 프로젝트 모두 [Lorem Picsum](https://picsum.photos) API로 여러 작가의 사진을 보여주는 갤러리 사이트 **VISTA**를 만듭니다.

## 프로젝트

| 폴더 | 라우터 | 주요 학습 내용 |
| --- | --- | --- |
| [`page-router/`](./page-router) | Pages Router | 파일 기반 라우팅, `_app` / `_document`, SSG · SSR · ISR, `getStaticPaths` + `fallback`, On-demand ISR, `getLayout`, `next/image`, `next/head` |
| [`app-router/`](./app-router) | App Router | `layout.tsx`, 서버 컴포넌트에서 바로 `await`, `metadata`, `not-found.tsx`, `'use client'` + `usePathname`, Cache Components(`'use cache'`, `cacheLife`) |

자세한 내용은 각 폴더의 README를 참고하세요.

## 기술 스택

- Next.js 16 · React 19 · TypeScript 5
- Tailwind CSS 4 (`clsx` + `tailwind-merge`)
- ESLint 9

## 실행 방법

두 프로젝트는 서로 독립된 Next.js 앱입니다. **각 폴더로 이동한 뒤** 설치하고 실행하세요.

```bash
# Pages Router
cd page-router
npm install
npm run dev        # → http://localhost:3000

# App Router
cd app-router
npm install
npm run dev        # → http://localhost:3000 (동시에 켜면 3001)
```

## Pages Router vs App Router 한눈에 보기

| 항목 | Pages Router | App Router |
| --- | --- | --- |
| 라우트 폴더 | `src/pages/` | `src/app/` |
| 페이지 파일 | `photos/index.tsx` | `photos/page.tsx` |
| 공통 레이아웃 | `_app.tsx` + `_document.tsx` | `layout.tsx` |
| 404 페이지 | `404.tsx` | `not-found.tsx` |
| 데이터 가져오기 | `getStaticProps` / `getServerSideProps` | 서버 컴포넌트에서 `await fetch()` |
| 캐시 / 재생성 | `revalidate` (ISR), `res.revalidate()` | `'use cache'` + `cacheLife()` |
| `<head>` 설정 | `next/head`의 `<Head>` | `export const metadata` |
| 현재 경로 | `useRouter()` (`next/router`) | `usePathname()` (`next/navigation`) |
| 컴포넌트 기본값 | 클라이언트 컴포넌트 | 서버 컴포넌트 (필요할 때 `'use client'`) |

## 참고 자료

- [`index.html`](./index.html) — **CSR · SSR · 서버 컴포넌트** 비교 강의 자료. 브라우저로 바로 열어서 볼 수 있습니다.

## 폴더 구조

```
EST-16-Next/
├── page-router/   # Pages Router 실습
├── app-router/    # App Router 실습
└── index.html     # CSR · SSR · 서버 컴포넌트 강의 자료
```

> 저장소 루트는 Next.js 프로젝트가 아닙니다. Vercel 등에 배포할 때는 **Root Directory**를 `page-router` 또는 `app-router`로 지정하세요.
