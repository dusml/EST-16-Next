import { fetchPhotos } from "@/utils/photos";
import { InferGetServerSidePropsType, InferGetStaticPropsType } from "next";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";




// export const getStaticProps = async () => {
export const getServerSideProps = async () => {
  const data = await fetchPhotos();
  
  // console.log('getStaticProps 실행');
  console.log('getServerSideProps 실행');
  
  return {
    props: { data }
  }
}

/* useEffect */
// 브라우저의 화면이 뜬 뒤
// API 호출은 방문자 수만큼

/* getStaticProps */
// 서버에서 HTML이 브라우저에 만들어지기 전 
// 딱 1번

/* getStaticProps */
// 빌드할 때 한 번 요청  SSG
// 모두에게 같은 데이터를 보여줘야 할 때, 잘 안바뀌는 데이터

/* getServerSideProps */
// 요청마다 (사이트 새로고침) SSR 
// 사용자마다 쿼리마다 다른 데이터를 보내줘야 할 때 

// function Page({data}:InferGetStaticPropsType<typeof getStaticProps>) {
function Page({data}:InferGetServerSidePropsType<typeof getServerSideProps>) {
  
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
                  width={300} // 실제로 그릴 크기가 아니라 비율잡기(자리잡기용)입니다.
                  height={200} // 이미지가 늦게 와도 그 자리만큼 미리 비워둬서 화면이 덜컹거리지 않음. 
                  className="w-full h-auto"
                  sizes="50vw" // 이 이미지는 화면 폭의 절반으로 보인다 -> 핸드폰에서는 작은 파일, 큰 모니터에서는 선명한 파일 
                  loading={i < 4 ? 'eager' : 'lazy'} // 첫 줄만 (화면에 보이는 갯수) 바로 받고 나머지는 스크롤 할 때 
                  // priority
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