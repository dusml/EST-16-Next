import { Photo } from "@/types/photo";
import { fetchPhotoById } from "@/utils/photos";
import type { GetStaticPaths, GetStaticProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";



type Params = { id: string }

/* Partial Static Generation */
// 어떤 페이지 만들 거야?
export const getStaticPaths: GetStaticPaths<Params> = () => {
  return {
    paths: [
      { params: { id: '40' } },
      { params: { id: '41' } },
      { params: { id: '42' } },
    ],
    // fallback:false 목록이 없으면 그냥 404 띄워!
      fallback: true //로딩 화면 부터 띄어(fallback) -> 만들어 -> 다 만들었어?? 렌더링해!
    // fallback: 'blocking' // 목록에 없어? 그럼 서버에서 만들어서 보내줄게 근데 그 전까진 화면에 뭐 없다? SSR
  }
}

// 뭐가  리턴이 되어야 하는데 하면 저 위에 페스를 만들어야 한다고 
// 각 페이지에 어떤 데이터를 넣을 거야?

// export const getStaticProps = async (data) => {
export const getStaticProps:GetStaticProps<{data:Photo | null}, Params>= async ({params}) => {

  // console.log(data);
  // 브라우저에서는 안나오세 떄문에 터미널에서 확인을 해야 한다.

  const data = await fetchPhotoById(params!.id)
  

  if(!data) return { notFound:true };
  // if(!data) return { redirect: { destination:'/login'} }; // 다 내장되어 있다. 이건 페이지를 다른 곳으로 로드를 시켜 준다.

  return {
    props:{data}
  }
}


function Detail ({data}:InferGetServerSidePropsType<typeof getStaticProps>){

  // console.log( data );
  

  // const [data,setData] = useState<Photo | null>(null)
  // const router = useRouter();

  // useEffect(()=>{
  //   fetchPhotoById(router.query.id)
  //   .then(setData)
  // })

  // console.log(data);
  
  const router = useRouter();

  console.log( router );

  if(router.isFallback) return <div className="p-4 text-center">데이터 로딩 중...😭</div> // 이부분에 스캘랩톤 유아이가 들어간다고  보면 되!
  
  if(!data) return <div>이미지 로드 실패</div>;


  return (
    <>
      <Head>
        <title>{`VISTA - ${data.author}`}</title>
        <meta property="og:image" content={data.download_url}/>
        <meta property="og:title" content={data.author}/>
        <meta property="og:description" content={`Photo By ${data.author}`}/>
      </Head>
      <div className="flex p-4 flex-col">
        <h2>작품 자세히 보기</h2>
        <h3>Image Id : {data.id}</h3>
        <Image
          src={data.download_url}
          alt={data.author}
          width={data.width}
          height={data.height}
          sizes="100vw"
          preload // 상세 페이지에 메인 이미지 LCP인 경우 페이지 소스에 HTML을 읽자마자 로드할 수 있도록
          className="w-full h-auto"
        />
        <h3>Photo By : {data.author}</h3>
        <p>
          Image URL : <a href={data.url}>{data.url}</a>
        </p>
    </div>
    </>
  )
}


export default Detail;

/*
  <Dynamic Routing - 상세 페이지>

  - [id].tsx는 동적 경로를 처리하는 페이지이다.
  - useRouter()로 현재 라우터 정보를 가져온다.
  - router.query로 URL에 포함된 동적 경로 값을 확인한다.
  - router.query.id는 [id]에 해당하는 값을 가져온다.
  - 하나의 파일에서 여러 상세 페이지 경로를 처리할 수 있다.
*/