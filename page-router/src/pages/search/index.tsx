// import { Photo } from "@/types/photo";
import { fetchPhotos } from "@/utils/photos";
import type { GetServerSideProps, InferGetServerSidePropsType, InferGetStaticPropsType } from "next";
import Head from "next/head"
import Link from "next/link";
import Image from "next/image";
import Form from "next/form";
// import { useRouter } from "next/router"
// import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { NextPageWithLayout } from "../_app";
import SubLayout from "@/components/SubLayout";



// export const getServerSideProps:GetServerSideProps<{q:string; result: Photo[]}> = async({query}) => {
  
//   const q = typeof query.q === 'string' ? query.q.trim() : '';
  
//   if(!q) return { props: {q, result:[]}}
  
//   const list = await fetchPhotos();
//   const result = list.filter((p)=> p.author.toLowerCase().includes(q.toLowerCase()));
  
//   return { props: { q, result }}
  
// }

export const getStaticProps = async () => {
  const list = await fetchPhotos();

  return {
    props: {list},
    revalidate:600 // ISR (Incremental(점진적) Static(정적인) Regeneration(재생성))
  }
}

type Props = InferGetStaticPropsType<typeof getStaticProps>

// function Page({q, result}: InferGetServerSidePropsType<typeof getServerSideProps>) {
// function Page ({list}:InferGetStaticPropsType<typeof getStaticProps>){
const Page:NextPageWithLayout<Props> = ({list}) => {

  // const router = useRouter();
  // const [keyword, setKeyword] = useState(q);
  
  // const onSubmit = (e:React.FormEvent<HTMLFormElement>) => {
  //   e.preventDefault();
  //   router.push(`/search?q=${encodeURIComponent(keyword.trim())}`)
    
  // }

  // const router = useRouter();
  // const [loading, setLoading] = useState(false);

  // useEffect(() => {
  //   // 파생 상태
  //   const start = () => setLoading(true);
  //   const done = () => setLoading(false);

  //   router.events.on('routeChangeStart', start);
  //   router.events.on('routeChangeComplete', done);
  //   router.events.on('routeChangeError', done);

  //   return () => {
  //     router.events.off('routeChangeStart', start);
  //     router.events.off('routeChangeComplete', done);
  //     router.events.off('routeChangeError', done);
  //   }
  // }, [router])




  // console.log({list});
  
  // q값은 어떻게 얻음
  // useSearchParams 사용하면 됨
  const searchParams = useSearchParams();
  const q = searchParams.get('q')?.trim() ?? ""
  // console.log(searchParams.get('q')?.trim() ?? "");


  // 클라이언트에서 필터링 어떻게함? array.filter 사용하면 됨

  const result = q ? list.filter((p)=> p.author.toLowerCase().includes(q.toLowerCase())) : []


  // return;
  

  return (
    <>
      <Head>
        <title>VISTA | Search</title>
      </Head>
      <div>
        <Form action="search" className="border border-gray-600 p-2 m-4 rounded flex justify-center">
          {/* onSubmit 지우고 서취 입력, 리엑트에서 => 넥스트로 변환 */}
          <label htmlFor="search" className="sr-only">
            작가 이름
          </label>
          <input type="search" id="search"
            // value={keyword}
            // onChange={(e)=> setKeyword(e.target.value)}
            name="q"
            key={q}
            defaultValue={q}
            className="border border-amber-50 rounded indent-2"
          />
          <button type="submit" className="bg-blue-500 px-2 py-0.5 ml-2 rounded text-white">검색</button>
        </Form>
        <div className="px-4">
          {/* {loading && <p>검색 중 ...⭐</p>} */}
          {q && (
              <p className="mt-6 text-sm">
                <b>{q}</b> 검색 결과 : {result.length}건
              </p>
            )}
          <ul className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
            {result.map((p)=>(
                <li key={p.id} className="bg-black">
                  <Link href={`/photos/${p.id}`} aria-label={`Go To Photo ${p.id}`}>
                    <Image 
                      src={p.download_url}
                      alt={p.author}
                      width={400}
                      height={300}
                      sizes="(max-width: 768px) 50vw, 33vw"
                      className="w-full h-auto"
                    />
                  </Link>
                  <span>Photo By {p.author}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </>
  )
}
Page.getLayout = (page) => <SubLayout>{page}</SubLayout>

export default Page

/*
  [추가 - 서버와 클라이언트의 역할 분리]
  서버와 클라이언트에서 처리할 작업을 구분한다.

  - 서버 : 필요한 데이터를 요청하고 준비하여 props로 전달한다.
  - 클라이언트 : 전달받은 데이터를 활용하여 사용자 입력,
    이벤트 처리, 검색 및 필터링 등을 수행할 수 있다.

  이미 가져온 데이터를 재사용하면 불필요한 데이터 요청을
  줄일 수 있다.

  단, Next.js의 컴포넌트는 서버에서도 렌더링될 수 있다.
  데이터의 크기와 서비스의 목적에 따라 처리 위치를 결정한다.
*/