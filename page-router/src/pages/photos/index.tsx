import { fetchPhotos } from "@/utils/photos";
import { InferGetServerSidePropsType, InferGetStaticPropsType } from "next";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";



export const getStaticProps = async () => {
// export const getServerSideProps = async () => {
  const data = await fetchPhotos();

  // console.log('getStaticProps 실행!')
  // 클라이언트에서는 안보임.
  
  return {
    props: { data }
  }
}


/* useEffect */
// 브라우저의 화면이 뜬 뒤
// API 호출은 방문자 수만큼

/* getStaticProps */
// 서버에서 HTML 이 브라우저에 만들어지기 전
// 딱 1번


/* getStaticProps */
// 빌드할 때 한 번 요청 (SSG)
// 모두에게 같은 데이터를 보여줘야 할 때, 잘 안 바뀌는 데이터

/* getServerSideProps */
// 요청마다 실행 (사이트 새로고침) SSR
// 사용자마다 쿼리마다 다른 데이터를 보내줘야 할 때


function Page({data}:InferGetStaticPropsType<typeof getStaticProps>) {
// function Page({data}:InferGetServerSidePropsType<typeof getServerSideProps>) {

  
  return (
    <>
      <Head>
        <title>VISTA | Photos</title>
      </Head>
      { 
      <ul className="grid grid-cols-2 gap-4 p-4">
        {
          data.map((p,i)=>(
            <li key={p.id} className="mb-4">
              <Link href={`/photos/${p.id}`}>
                <Image
                  src={p.download_url}
                  alt={p.author}
                  width={300} // 실제로 그릴 크기가 아니라 비율잡기 (자리 잡기용)입니다.
                  height={200} // 이미지가 늦게 와도 그 자리 만큼 화면이 덜컹 거리지 않은
                  className="w-full h-auto"
                  sizes="50vw" // 이 이미지는 화면 폭의 전반으로 보인다. -> 폰으로 봤을때 작을 파일로, 큰 모니터에는 선명한 파일로 
                  loading={i <4 ? 'eager' : 'lazy'} // 첫줄 만 (화면에 보이느 갯수) 바로 받고 나머지는 스크롤 할때
                  // next.js v15+ =>  priority
                  />
              </Link>
              <span className="block truncate">작가 : {p.author}</span>
            </li>
          ))
        }
      </ul>
    }
    </>
  )
}
export default Page