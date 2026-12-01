import Head from "next/head";
import Link from "next/link";



function NotFound() {
  return (
    <>
      <Head>
        <title>VISTA | 404</title>
      </Head>
      <div className="p-10 text-center">
        <h2 className="text-2xl font-bold">🚨페이지를 찾을 수 없습니다.🚨</h2>
        <Link href="/" className="mt-4 inline-block underline">홈으로</Link>
      </div>
    </>
    
  )
}

export default NotFound;