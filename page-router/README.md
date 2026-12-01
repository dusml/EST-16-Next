# VISTA — Next.js Pages Router 실습

다양한 작가들의 사진을 모아 보여주는 갤러리 사이트 **VISTA**입니다.
Next.js **Pages Router**의 라우팅, 공통 레이아웃, 데이터 페칭(SSG / SSR / ISR / fallback), `next/image` 최적화를 익히기 위한 실습 프로젝트입니다.

> 같은 사이트를 App Router로 다시 만든 버전은 [`app-router`](../app-router)에 있습니다.

사진 데이터는 [Lorem Picsum](https://picsum.photos) API를 사용합니다.

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 프레임워크 | Next.js 16 (Pages Router, Turbopack) |
| UI | React 19 |
| 언어 | TypeScript 5 |
| 스타일 | Tailwind CSS 4, `clsx` + `tailwind-merge` |
| 애니메이션 | GSAP 3 (`@gsap/react`, `ScrollTrigger`) |
| 린트 | ESLint 9 (`eslint-config-next`) |

## 시작하기

```bash
npm install     # 의존성 설치
npm run dev     # 개발 서버 실행 → http://localhost:3000
npm run build   # 프로덕션 빌드
npm run start   # 빌드 결과 실행
npm run lint    # 린트 검사
```

> `getStaticProps` / `getStaticPaths`는 개발 모드(`npm run dev`)에서는 **요청마다** 실행됩니다.
> "빌드 시 1번 실행", "fallback 로딩 화면" 같은 SSG 동작을 제대로 보려면 `npm run build && npm run start`로 확인하세요.

## 폴더 구조

```
src/
├── pages/
│   ├── _app.tsx           # GlobalLayout + 페이지별 getLayout 적용
│   ├── _document.tsx      # HTML 문서 구조 (lang="ko-KR")
│   ├── index.tsx          # 메인 페이지 (ISR, GSAP)   → /
│   ├── 404.tsx            # 커스텀 404 페이지
│   ├── photos/
│   │   ├── index.tsx      # 사진 목록 (SSG)          → /photos
│   │   └── [id].tsx       # 사진 상세 (동적 라우팅)   → /photos/:id
│   ├── search/index.tsx   # 작가 검색 (ISR + next/form) → /search
│   ├── login/index.tsx    # 로그인 페이지 (준비 중)  → /login
│   ├── admin/index.tsx    # 캐시 갱신 버튼 (On-demand ISR) → /admin
│   └── api/
│       ├── hello.ts       # API Route 예제          → /api/hello
│       └── revalidate.ts  # 메인 페이지 재생성 API   → /api/revalidate
├── components/
│   ├── GlobalLayout.tsx   # Header + main + Footer, 공통 meta 태그
│   ├── SubLayout.tsx      # 일부 페이지에만 쓰는 추가 레이아웃 (getLayout)
│   ├── Header.tsx         # 로고, 네비게이션 (현재 경로 활성화 표시)
│   └── Footer.tsx
├── types/photo.ts         # Photo 타입 정의
├── utils/
│   ├── photos.ts          # Picsum API 호출 함수
│   ├── navigation.ts      # 네비게이션 메뉴 목록
│   └── tw.ts              # Tailwind 클래스 병합 유틸 (clsx + twMerge)
├── styles/globals.css
└── backup/                # 실습 중 백업 코드 (라우팅에 포함되지 않음)
```

---

## 주요 학습 내용

### 1. 파일 기반 라우팅

Pages Router에서는 **`src/pages` 폴더 안의 파일 경로가 곧 URL**입니다. 라우터를 따로 설정할 필요가 없습니다.

| 파일 | URL |
| --- | --- |
| `pages/index.tsx` | `/` |
| `pages/photos/index.tsx` | `/photos` |
| `pages/photos/[id].tsx` | `/photos/1`, `/photos/42` … |
| `pages/404.tsx` | 없는 경로로 접근했을 때 |
| `pages/api/hello.ts` | `/api/hello` (페이지가 아닌 API) |

#### 동적 라우팅 `[id].tsx`
파일 이름을 대괄호로 감싸면 그 자리에 어떤 값이 와도 같은 파일이 처리합니다.
하나의 파일로 수많은 상세 페이지를 만들 수 있습니다.

```tsx
const router = useRouter();
router.query.id;    // /photos/42 → "42"
router.pathname;    // "/photos/[id]"
router.isFallback;  // fallback 페이지를 생성 중인지 여부
```

#### 페이지 이동 `<Link>`
`<a>` 대신 `next/link`의 `<Link>`를 쓰면 페이지 전체를 새로 불러오지 않고 필요한 부분만 바꿔서 이동합니다(클라이언트 사이드 네비게이션).

```tsx
<Link href={`/photos/${p.id}`}>...</Link>
```

#### 현재 메뉴 활성화 (`Header.tsx`)
`router.pathname`과 메뉴의 `href`를 비교해서 현재 페이지 메뉴에 스타일을 줍니다.
메뉴 목록은 `utils/navigation.ts`에 배열로 분리해 `map`으로 그립니다.

```tsx
className={tw(
  "hover:text-red-400 transition-colors font-bold",
  router.pathname === href && "text-red-500 underline"
)}
```

> `tw()`는 `clsx`(조건부 클래스)와 `tailwind-merge`(충돌하는 Tailwind 클래스 정리)를 합친 유틸입니다.
> 조건이 `false`면 그 클래스는 무시되고, 같은 속성의 클래스가 겹치면 뒤의 것만 남깁니다.

---

### 2. `_app.tsx`와 `_document.tsx`

| 파일 | 역할 | 실행 위치 |
| --- | --- | --- |
| `_app.tsx` | 모든 페이지를 감싸는 **공통 컴포넌트** (레이아웃, 전역 CSS) | 서버 + 브라우저 |
| `_document.tsx` | `<html>`, `<body>` 같은 **HTML 뼈대** 설정 | 서버에서만 |

```tsx
// _app.tsx
export default function App({ Component, pageProps }: AppProps) {
  return (
    <GlobalLayout>
      <Component {...pageProps} />
    </GlobalLayout>
  );
}
```

- `Component` — 현재 URL에 해당하는 페이지 컴포넌트
- `pageProps` — `getStaticProps` 등이 리턴한 `props`가 여기로 들어옴
- 페이지를 이동하면 `Component`만 바뀌고 `GlobalLayout`(Header/Footer)은 그대로 유지됩니다.
- 전역 CSS(`globals.css`)는 `_app.tsx`에서만 import할 수 있습니다.

`_document.tsx`에서는 `<Html lang="ko-KR">`로 문서 언어를 한국어로 지정했습니다(접근성·SEO).

---

### 3. 데이터 페칭 방식 비교

| 방식 | 실행 시점 | 실행 위치 | 사용하는 경우 |
| --- | --- | --- | --- |
| `useEffect` (CSR) | 화면이 뜬 **뒤** | 브라우저 | 사용자 상호작용에 따른 데이터 |
| `getStaticProps` (SSG) | **빌드할 때 1번** | 서버(빌드) | 모두에게 같고, 잘 안 바뀌는 데이터 |
| `getServerSideProps` (SSR) | **요청마다** | 서버 | 사용자·쿼리마다 다른 데이터 |

#### `useEffect`와의 차이
- `useEffect`는 빈 HTML이 먼저 뜨고, 그 뒤에 브라우저에서 API를 호출합니다. → API 호출이 **방문자 수만큼** 일어나고, 검색엔진은 빈 화면을 보게 됩니다.
- `getStaticProps`는 HTML이 만들어지기 **전에** 서버에서 데이터를 받아 HTML에 채워 넣습니다. → API 호출은 **빌드 때 딱 1번**, 브라우저는 완성된 HTML을 받습니다.

#### `getStaticProps`의 특징
- 서버에서만 실행되므로 `console.log`는 **브라우저 콘솔이 아니라 터미널**에 찍힙니다.
- 리턴한 `props`가 페이지 컴포넌트의 props로 전달됩니다.
- `InferGetStaticPropsType<typeof getStaticProps>`로 props 타입을 자동 추론할 수 있습니다.

```tsx
// pages/photos/index.tsx
export const getStaticProps = async () => {
  const data = await fetchPhotos();
  return { props: { data } };
};

function Page({ data }: InferGetStaticPropsType<typeof getStaticProps>) { ... }
```

`getServerSideProps`로 바꾸려면 함수 이름과 타입(`InferGetServerSidePropsType`)만 바꾸면 됩니다. 쓰는 방법은 같고 **실행 시점**만 다릅니다.

#### 리턴 값 종류

| 리턴 | 결과 |
| --- | --- |
| `{ props: { ... } }` | 페이지에 데이터 전달 |
| `{ notFound: true }` | 404 페이지 표시 |
| `{ redirect: { destination: '/login' } }` | 다른 페이지로 이동 |

---

### 4. 동적 페이지 + SSG: `getStaticPaths`

동적 경로(`[id].tsx`)에 SSG를 쓰려면, 빌드할 때 **어떤 id의 페이지를 미리 만들지** 알려줘야 합니다. 그게 `getStaticPaths`입니다.

- `getStaticPaths` → "**어떤 페이지**를 만들 거야?"
- `getStaticProps` → "각 페이지에 **어떤 데이터**를 넣을 거야?"

```tsx
// pages/photos/[id].tsx
export const getStaticPaths: GetStaticPaths<Params> = () => ({
  paths: [
    { params: { id: '40' } },
    { params: { id: '41' } },
    { params: { id: '42' } },
  ],
  fallback: true,
});

export const getStaticProps: GetStaticProps<{ data: Photo | null }, Params> =
  async ({ params }) => {
    const data = await fetchPhotoById(params!.id);
    if (!data) return { notFound: true };
    return { props: { data } };
  };
```

이 프로젝트는 40·41·42번만 빌드 때 미리 만들고(**Partial Static Generation**), 나머지 id는 처음 요청이 올 때 만듭니다.

#### `fallback` 옵션

| 값 | 목록에 없는 id로 접근하면 |
| --- | --- |
| `false` | 바로 **404** |
| `true` | **로딩 화면**을 먼저 보여주고 → 서버에서 페이지 생성 → 완성되면 렌더링 |
| `'blocking'` | 서버가 다 만들 때까지 **아무것도 안 보이다가** 완성된 HTML 응답 (SSR처럼 동작) |

한 번 생성된 페이지는 저장되기 때문에, 다음 방문자부터는 미리 만든 페이지처럼 바로 받습니다.

#### `fallback: true`일 때 로딩 처리
페이지 생성 중에는 `data`가 아직 없기 때문에 반드시 `router.isFallback`을 확인해야 합니다. 이 자리에 보통 스켈레톤 UI를 넣습니다.

```tsx
if (router.isFallback) return <div>데이터 로딩 중...😭</div>;
if (!data) return <div>이미지 로드 실패</div>;
```

---

### 5. 이미지 최적화 `next/image`

`<img>` 대신 `next/image`의 `<Image>`를 쓰면 이미지 크기 조절, WebP 등 포맷 변환, 지연 로딩을 Next.js가 처리해 줍니다.

#### 외부 이미지 허용 (`next.config.ts`)
보안상 외부 도메인 이미지는 등록한 곳만 사용할 수 있습니다. Picsum은 실제 이미지를 `fastly.picsum.photos`에서 내려주기 때문에 두 도메인을 모두 등록했습니다.

```ts
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'picsum.photos', pathname: '/**' },
    { protocol: 'https', hostname: 'fastly.picsum.photos', pathname: '/**' },
  ],
},
```

#### 주요 속성

| 속성 | 의미 | 사용한 곳 |
| --- | --- | --- |
| `width` / `height` | 실제 그릴 크기가 아니라 **비율(자리) 잡기용**. 이미지가 늦게 와도 화면이 덜컹거리지 않게 함(CLS 방지) | 전체 |
| `sizes` | 화면에서 이미지가 차지하는 폭. 폰에서는 작은 파일, 큰 모니터에서는 선명한 파일을 받게 함 | 목록 `50vw`, 상세 `100vw` |
| `loading` | `eager` = 바로 받기, `lazy` = 화면에 보일 때 받기 | 목록 첫 4장만 `eager` |
| `preload` | HTML을 읽자마자 미리 받기. 페이지의 메인 이미지(LCP)에 사용 (v15까지는 `priority`) | 상세 메인 이미지 |

```tsx
// 목록: 2열 그리드라 화면 폭의 절반, 첫 줄(4장)만 바로 로드
<Image
  src={p.download_url}
  alt={p.author}
  width={300}
  height={200}
  sizes="50vw"
  loading={i < 4 ? 'eager' : 'lazy'}
  className="w-full h-auto"
/>
```

> `className="w-full h-auto"`로 실제 표시 크기는 CSS가 정하고, `width`/`height`는 비율만 알려주는 역할을 합니다.

---

### 6. SEO / 메타 태그 `next/head`

`next/head`의 `<Head>` 안에 넣은 태그는 HTML `<head>`로 들어갑니다.

- **공통 메타** (`GlobalLayout.tsx`) — `viewport`, `description`을 모든 페이지에 적용
- **페이지별 제목** — 각 페이지에서 `<title>VISTA | Photos</title>`처럼 지정
- **Open Graph** (`[id].tsx`) — 카카오톡·SNS에 링크를 공유할 때 보이는 미리보기 이미지·제목·설명

```tsx
<Head>
  <title>{`VISTA - ${data.author}`}</title>
  <meta property="og:image" content={data.download_url} />
  <meta property="og:title" content={data.author} />
  <meta property="og:description" content={`Photo By ${data.author}`} />
</Head>
```

> `<title>` 안에는 문자열 하나만 들어가야 해서 템플릿 리터럴로 묶었습니다.
> SSG로 HTML에 미리 들어가 있기 때문에 검색엔진·SNS 크롤러도 이 정보를 읽을 수 있습니다.

---

### 7. ISR — `revalidate`

SSG는 빌드할 때 한 번만 만들기 때문에 데이터가 바뀌어도 반영되지 않습니다.
`getStaticProps`에 `revalidate`(초)를 넣으면 **정해진 시간이 지난 뒤 들어온 요청 때 페이지를 뒤에서 다시 만듭니다** (Incremental Static Regeneration).

```tsx
// pages/index.tsx
export const getStaticProps = async () => {
  const data = await getRandomPhotos();
  return {
    props: { data },
    revalidate: 10, // 10초가 지나면 다음 요청 때 새로 만듦
  };
};
```

| 상태 | 의미 |
| --- | --- |
| Fresh | 아직 유효한 캐시 |
| Stale | 유효 시간이 지나 갱신이 필요한 캐시 |
| Revalidate | 캐시를 다시 확인하고 새로 만드는 과정 |

시간이 지난 뒤 첫 요청에는 **기존 페이지를 먼저 보여주고**, 그동안 뒤에서 새 페이지를 만듭니다. 새 페이지가 완성되면 다음 요청부터 그 페이지를 보여줍니다. 이 전략을 **Stale-While-Revalidate**라고 합니다.

| 페이지 | `revalidate` |
| --- | --- |
| 메인 `/` | 10초 (랜덤 사진) |
| 검색 `/search` | 600초 (사진 목록) |

#### On-demand ISR — 원할 때 바로 갱신

시간을 기다리지 않고 **버튼을 눌렀을 때 바로** 페이지를 다시 만들 수도 있습니다.
API Route에서 `res.revalidate(경로)`를 호출하면 됩니다.

```ts
// pages/api/revalidate.ts
export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  try {
    await res.revalidate("/");
    return res.json({ success: true, message: "...", timestamp: new Date().toISOString(), path: "/" });
  } catch (err) {
    return res.status(500).json({ success: false, message: "..." });
  }
}
```

`/admin` 페이지의 "캐시 갱신하기" 버튼이 `/api/revalidate`에 `POST` 요청을 보내고, 요청 중에는 `pending` 상태로 버튼을 비활성화합니다.

> 실제 서비스에서는 아무나 호출하지 못하도록 비밀 토큰 확인을 추가해야 합니다.

---

### 8. 페이지별 레이아웃 — `getLayout`

`_app.tsx`의 `GlobalLayout`은 모든 페이지에 적용됩니다. **일부 페이지에만** 추가 레이아웃을 씌우고 싶을 때는 페이지 컴포넌트에 `getLayout` 함수를 붙입니다.

```tsx
// pages/_app.tsx
export type NextPageWithLayout<P = object> = NextPage<P> & {
  getLayout?: (page: ReactElement) => ReactNode;
};

const getLayout = Component.getLayout ?? ((page) => page);
return <GlobalLayout>{getLayout(<Component {...pageProps} />)}</GlobalLayout>;
```

```tsx
// pages/index.tsx
const Home: NextPageWithLayout<Props> = ({ data }) => { ... };
Home.getLayout = (page) => <SubLayout>{page}</SubLayout>;
```

- `getLayout`이 있는 페이지(메인, 검색)만 `SubLayout`으로 한 번 더 감싸집니다.
- 없는 페이지는 `(page) => page`로 그대로 렌더링됩니다.

---

### 9. 검색 — `next/form` + `useSearchParams`

검색 페이지는 사진 목록을 ISR로 미리 받아 두고, **검색어 필터링은 브라우저에서** 합니다.

```tsx
const searchParams = useSearchParams();
const q = searchParams.get('q')?.trim() ?? '';
const result = q
  ? list.filter((p) => p.author.toLowerCase().includes(q.toLowerCase()))
  : [];
```

```tsx
<Form action="search">
  <input type="search" name="q" key={q} defaultValue={q} />
  <button type="submit">검색</button>
</Form>
```

- `next/form`의 `<Form>`은 제출하면 `?q=검색어`를 붙여 **클라이언트 사이드로 이동**합니다. `onSubmit`, `useState`, `router.push` 없이 검색 폼을 만들 수 있습니다.
- `key={q}`를 줘서 URL의 검색어가 바뀌면 input도 새 값으로 초기화됩니다.
- 처음에는 `getServerSideProps`로 요청마다 서버에서 필터링했지만, 데이터가 작기 때문에 **이미 받아 둔 목록을 재사용**하는 방식으로 바꿨습니다.

---

### 10. 스크롤 애니메이션 — GSAP

메인 페이지에서는 `@gsap/react`의 `useGSAP`과 `ScrollTrigger`로 사진이 화면에 들어올 때 아래에서 위로 나타나게 했습니다.

```tsx
useGSAP(() => {
  gsap.utils.toArray<HTMLElement>('.photo-item').forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 30,
      duration: 0.6,
      scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none reverse' },
    });
  });
}, { scope: listRef });
```

- `useGSAP`은 컴포넌트가 사라질 때 애니메이션을 자동으로 정리해 줍니다.
- `scope: listRef`로 선택자(`.photo-item`)가 이 목록 안에서만 찾아지게 합니다.

---

### 11. 기타

- **커스텀 404** — `pages/404.tsx`를 만들면 없는 경로로 접근하거나 `notFound: true`를 리턴할 때 이 페이지가 뜹니다.
- **API Route** — `pages/api/` 안의 파일은 페이지가 아니라 서버 API가 됩니다. (`/api/hello` → `{ "name": "John Doe" }`)
- **경로 별칭 `@/`** — `@/utils/photos`처럼 `src/`를 기준으로 import합니다. (`tsconfig.json`의 `"@/*": ["./src/*"]`)
- **타입 분리** — API 응답 형태를 `types/photo.ts`의 `Photo` 인터페이스로 정의해 여러 파일에서 재사용합니다.
- **API 함수 분리** — fetch 로직을 `utils/photos.ts`에 모아 페이지 코드를 단순하게 유지합니다. 404면 `null`을 리턴하고, 그 외 오류는 에러를 던집니다.

## API

| 함수 | 요청 URL | 설명 |
| --- | --- | --- |
| `fetchPhotos()` | `https://picsum.photos/v2/list?page=5&limit=10` | 사진 목록 10개 |
| `fetchPhotoById(id)` | `https://picsum.photos/id/{id}/info` | 사진 1개 정보 (404면 `null`) |
| `getRandomPhotos(count)` | `https://picsum.photos/400/300` | 랜덤 이미지 URL `count`개 (`Promise.all`로 동시 요청) |

```ts
interface Photo {
  id: string;
  author: string;
  width: number;
  height: number;
  url: string;          // Unsplash 원본 페이지 주소
  download_url: string; // 실제 이미지 주소
}
```
