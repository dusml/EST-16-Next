import Head from "next/head"
import Footer from "./Footer"
import Header from "./Header"

function GlobalLayout({children}:{children: React.ReactNode}) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="VISTA만의 개성있는 작가들의 사진 모음집을 만나보세요."/>
      </Head>
      <div className="min-h-screen flex flex-col">
        <Header></Header>
        <main className="flex-1">{children}</main>
        <Footer></Footer>
      </div>
    </>
  )
}

export default GlobalLayout