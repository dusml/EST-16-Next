'use client'

import { navItems } from "@/utils/navigation"
import tw from "@/utils/tw";
import Image from "next/image";
import Link from "next/link"
import { usePathname } from "next/navigation";
// import { useRouter } from "next/router"

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname.startsWith(href);

function Header() {

  // console.log('header  실행');
  // const {pathname} = useRouter();
  const pathname = usePathname();


  return (
    <header className="bg-white text-slate-600 flex justify-between px-4 py-2 items-center">
      <h1>
        <Link href="/">
          <Image
            src="/logo.png"
            alt="VISTA 로고"
            width={160}
            height={90}
            className="w-30 h-auto"
            loading="eager"
          />
        </Link>
      </h1>
      <nav>
        <h2 className="sr-only">메인 메뉴</h2>
        <ul className="flex gap-3 text-xs">
          {
            navItems.map(({ href, label }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={
                      tw(
                        "hover:text-red-400 transition-colors font-bold",
                        active && "text-red-500 underline"
                      )
                    }
                  >
                    {label}
                  </Link>
                </li>
              )
            })
          }
        </ul>
      </nav >
    </header>
  )
}
export default Header


/*
  [추가 - isActive 함수]
  현재 페이지의 경로와 메뉴의 경로를 비교하여
  해당 메뉴가 활성화된 상태인지 확인하는 함수이다.

  - pathname : 현재 페이지의 경로
  - href : 메뉴의 이동 경로
  - startsWith() : 특정 문자열로 시작하는지 확인하는 메서드

  홈('/')은 주소가 정확히 일치하는지 비교하고,
  나머지 메뉴는 해당 경로로 시작하는지 확인한다.
  비교 결과를 true 또는 false로 반환한다.
*/


/*
  [추가 - 조건부 스타일과 접근성]
  active 값을 활용하여 현재 선택된 메뉴를 구분한다.

  - aria-current : 현재 페이지임을 보조 기술에 전달한다.
  - tw() : 클래스 이름을 조합하는 용도로 사용한다.
  - active && : active가 true일 때만 추가 스타일을 적용한다.

  현재 활성화된 메뉴에는 빨간색 글자와 밑줄을 적용한다.
  활성화되지 않은 메뉴에는 기본 스타일만 적용한다.
*/

/*
  [추가 - Next.js 컴포넌트]
  - Link : 페이지 전체를 새로고침하지 않고 페이지를 이동할 수 있다.
  - Image : Next.js에서 이미지 최적화를 지원하는 컴포넌트이다.
  - loading="eager" : 이미지를 지연시키지 않고 로딩한다.
  - sr-only : 화면에서는 숨기지만 스크린 리더는 읽을 수 있도록 한다.
*/


