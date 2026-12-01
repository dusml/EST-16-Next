import Head from "next/head"
import Footer from "./Footer"
import Header from "./Header"
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother);

function GlobalLayout({children}:{children: React.ReactNode}) {

  useGSAP(() => {
    ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.2,
      effects: true,
      normalizeScroll: true, // mobile 호환성
      ignoreMobileResize: true // 모바일에서는 resize 이벤트 무시
    })
  })

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="VISTA만의 개성있는 작가들의 사진 모음집을 만나보세요." />
      </Head>

      <div id="smooth-wrapper" className="min-h-screen">
        <div id="smooth-content" className="min-h-screen flex flex-col">
          <Header></Header>
          <main className="flex-1">{children}</main>
          <Footer></Footer>
        </div>
      </div>
    </>
  )
}

export default GlobalLayout