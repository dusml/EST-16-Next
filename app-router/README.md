# VISTA — Next.js App Router 실습

[`page-router`](../page-router)에서 만든 사진 갤러리 **VISTA**를 **App Router**로 다시 만드는 실습 프로젝트입니다.
같은 화면을 App Router 방식으로 옮기면서 레이아웃, 서버 컴포넌트, `metadata`, Cache Components(`'use cache'`)를 익힙니다.

사진 데이터는 [Lorem Picsum](https://picsum.photos) API를 사용합니다.

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 프레임워크 | Next.js 16 (App Router, Turbopack, Cache Components) |
| UI | React 19 |
| 언어 | TypeScript 5 |
| 스타일 | Tailwind CSS 4, `clsx` + `tailwind-merge` |
| 린트 | ESLint 9 (`eslint-config-next`) |

## 시작하기

```bash
npm install     # 의존성 설치
npm run dev     # 개발 서버 실행 → http://localhost:3000
npm run build   # 프로덕션 빌드
npm run start   # 빌드 결과 실행
npm run lint    # 린트 검사
```

## 폴더 구조

```
src/
├── app/
│   ├── layout.tsx         # 루트 레이아웃 (Header + main + Footer, 공통 metadata)
│   ├── page.tsx           # 메인 페이지              → /
│   ├── not-found.tsx      # 커스텀 404 페이지
│   ├── photos/page.tsx    # 사진 목록 (서버 컴포넌트) → /photos
│   ├── login/page.tsx     # 로그인 페이지 (준비 중)   → /login
│   ├── globals.css
│   └── favicon.ico
├── components/
│   ├── Header.tsx         # 로고, 네비게이션 ('use client', 현재 경로 활성화 표시)
│   └── Footer.tsx
├── types/photo.ts         # Photo 타입 정의
└── utils/
    ├── photos.ts          # Picsum API 호출 함수 ('use cache' 적용)
    ├── navigation.ts      # 네비게이션 메뉴 목록
    └── tw.ts              # Tailwind 클래스 병합 유틸 (clsx + twMerge)
```

---

## 주요 학습 내용

### 1. 파일 기반 라우팅 — `page.tsx`

App Router에서는 **`src/app` 안의 폴더가 URL**이 되고, 그 폴더에 `page.tsx`가 있어야 실제 페이지가 됩니다.
그래서 컴포넌트나 유틸 파일을 라우트 폴더 안에 같이 둬도 URL로 노출되지 않습니다.

| Pages Router | App Router | URL |
| --- | --- | --- |
| `pages/index.tsx` | `app/page.tsx` | `/` |
| `pages/photos/index.tsx` | `app/photos/page.tsx` | `/photos` |
| `pages/login/index.tsx` | `app/login/page.tsx` | `/login` |
| `pages/404.tsx` | `app/not-found.tsx` | 없는 경로 |

---

### 2. 레이아웃 — `layout.tsx`

Pages Router의 `_app.tsx`와 `_document.tsx`가 맡던 역할을 `app/layout.tsx` 하나가 합니다.
`<html>`, `<body>`를 직접 쓰고, 페이지는 `children`으로 들어옵니다.

```tsx
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko-KR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- 페이지를 이동해도 레이아웃은 **다시 렌더링되지 않고** 유지됩니다.
- `LayoutProps<"/">`는 Next.js가 자동으로 만들어 주는 타입이라 따로 import하지 않아도 됩니다.
- 전역 CSS(`globals.css`)는 루트 레이아웃에서 import합니다.

---

### 3. 서버 컴포넌트에서 데이터 가져오기

App Router의 컴포넌트는 기본적으로 **서버 컴포넌트**입니다. 그래서 `getStaticProps` 없이 컴포넌트 안에서 바로 `await`로 데이터를 받을 수 있습니다.

```tsx
// app/photos/page.tsx
async function Page() {
  const data = await fetchPhotos();

  return (
    <ul className="grid grid-cols-2 gap-4 p-4">
      {data.map((p, i) => ( ... ))}
    </ul>
  );
}
```

| Pages Router | App Router |
| --- | --- |
| `getStaticProps`에서 받아서 `props`로 넘김 | 컴포넌트 안에서 바로 `await` |
| `InferGetStaticPropsType`으로 props 타입 추론 | 함수 리턴 타입이 그대로 변수 타입 |
| 페이지 파일에서만 데이터 페칭 가능 | 어느 서버 컴포넌트에서든 가능 |

> 서버 컴포넌트의 `console.log`는 브라우저가 아니라 **터미널**에 찍힙니다.

---

### 4. 클라이언트 컴포넌트 — `'use client'`

`useState`, `useEffect`, 이벤트 핸들러, 브라우저 전용 훅이 필요한 컴포넌트는 파일 맨 위에 `'use client'`를 붙여야 합니다.

`Header.tsx`는 현재 경로에 따라 메뉴 스타일을 바꿔야 해서 클라이언트 컴포넌트로 만들었습니다.

```tsx
'use client'

import { usePathname } from "next/navigation";

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname.startsWith(href);

function Header() {
  const pathname = usePathname();
  ...
  <Link
    href={href}
    aria-current={active ? 'page' : undefined}
    className={tw("hover:text-red-400 font-bold", active && "text-red-500 underline")}
  >
}
```

- App Router에서는 `next/router`의 `useRouter` 대신 **`next/navigation`**의 `usePathname`을 씁니다.
- `startsWith`로 비교해서 `/photos/42` 같은 하위 경로에서도 `Photos` 메뉴가 활성화됩니다.
- `aria-current="page"`로 스크린 리더에도 현재 페이지를 알려줍니다.

---

### 5. Cache Components — `'use cache'`

`next.config.ts`에서 `cacheComponents: true`를 켜면 `'use cache'` 지시어로 원하는 함수나 컴포넌트의 결과를 캐시할 수 있습니다.

```ts
// utils/photos.ts
export async function fetchPhotos(): Promise<Photo[]> {
  'use cache'
  cacheLife('hours')
  const res = await fetch(`${BASE}/v2/list?page=5&limit=10`);
  if (!res.ok) throw new Error(`photos fetch fail: ${res.status}`);
  return res.json();
}
```

- `'use cache'` — 결과를 저장해 두고, 같은 요청이 오면 저장된 데이터를 돌려줍니다.
- `cacheLife('hours')` — 캐시를 얼마나 유지할지 정합니다. (`'seconds'`, `'minutes'`, `'hours'`, `'days'` 등)
- Pages Router의 `getStaticProps` + `revalidate`(ISR)와 비슷한 역할을 함수 단위로 할 수 있습니다.

#### 렌더링 방식 비교

| 방식 | 설명 | Pages Router에서 비슷한 것 |
| --- | --- | --- |
| cache | `'use cache'`로 데이터를 저장해 두고 재사용 | `getStaticProps` + `revalidate` |
| stream | 틀은 먼저 보내고, 데이터 부분은 준비되는 대로 흘려보냄 (`Suspense`) | `getServerSideProps` + 로딩 표시 |
| block | 데이터를 다 받을 때까지 기다렸다가 한 번에 응답 | `getServerSideProps` |

> `'use cache'`는 파일 맨 위에 써서 그 파일의 export 함수 전체에 적용할 수도 있습니다.
> 다만 이 파일의 `getRandomPhotos`처럼 **매번 결과가 달라야 하는 함수**까지 캐시되므로, 여기서는 함수마다 따로 붙였습니다.

---

### 6. 메타데이터 — `metadata`

`next/head` 대신 `metadata` 객체를 export하면 Next.js가 `<head>`에 넣어 줍니다. 서버 컴포넌트에서만 쓸 수 있습니다.

```tsx
// app/layout.tsx — 모든 페이지 공통
export const metadata: Metadata = {
  title: 'VISTA',
  description: '다양한 작가들의 사진전을 한곳에서 관람하세요.',
};

// app/photos/page.tsx — 페이지별로 덮어쓰기
export const metadata: Metadata = {
  title: 'VISTA | Photos',
};
```

---

### 7. 이미지 최적화 `next/image`

외부 이미지 도메인은 `next.config.ts`의 `images.remotePatterns`에 등록합니다. Picsum은 실제 이미지를 `fastly.picsum.photos`에서 주기 때문에 두 도메인을 모두 등록했습니다.

```tsx
<Image
  src={p.download_url}
  alt={p.author}
  width={300}
  height={200}
  sizes="50vw"
  loading={i < 2 ? 'eager' : 'lazy'}
  className="w-full h-auto"
/>
```

- `width` / `height` — 실제 크기가 아니라 비율(자리) 잡기용 (CLS 방지)
- `sizes="50vw"` — 2열 그리드라 화면 폭의 절반 크기 이미지를 받음
- `loading` — 첫 줄만 `eager`로 바로 받고, 나머지는 `lazy`

---

### 8. `next.config.ts` 설정

| 옵션 | 설명 |
| --- | --- |
| `cacheComponents: true` | `'use cache'`, `cacheLife` 사용 |
| `partialPrefetching: true` | 링크를 미리 가져올 때 필요한 부분만 가져옴 |
| `turbopack.rules` | Turbopack에서 Tailwind CSS 4 로더 적용 |
| `images.remotePatterns` | 외부 이미지 도메인 허용 |

## API

| 함수 | 요청 URL | 설명 |
| --- | --- | --- |
| `fetchPhotos()` | `https://picsum.photos/v2/list?page=5&limit=10` | 사진 목록 10개 (`'use cache'`, 1시간 단위 캐시) |
| `fetchPhotoById(id)` | `https://picsum.photos/id/{id}/info` | 사진 1개 정보 (404면 `null`) |
| `getRandomPhotos(count)` | `https://picsum.photos/400/300` | 랜덤 이미지 URL `count`개 (`Promise.all`로 동시 요청) |

## 진행 상황

- [x] 루트 레이아웃, Header / Footer
- [x] 메인 페이지
- [x] 사진 목록 (`/photos`)
- [x] 커스텀 404
- [ ] 사진 상세 (`/photos/[id]`)
- [ ] 검색 (`/search`)
- [ ] 로그인 (`/login`)
