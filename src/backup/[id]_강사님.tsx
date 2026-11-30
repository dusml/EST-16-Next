import { Photo } from "@/types/photo";
import { fetchPhotoById } from "@/utils/photos";
import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from "next";
import Image from "next/image";
import { useRouter } from "next/router";


type Params = { id:string }


/* Partial Static Generation */
// 어떤 페이지 만들거야 ?????????????????????
export const getStaticPaths:GetStaticPaths<Params> = () => {
  return {
    paths:[
      {params:{id:'40'}},
      {params:{id:'41'}},
      {params:{id:'42'}},
    ],
    // fallback: false // params 목록에 없으면 404 ~ 끝.
    // fallback: true // 로딩 화면 부터 띄워(fallback) -> 만들어 -> 다 만들었어? 랜더링 해
    fallback: 'blocking' // 목록에 없어? 그럼 서버에서 만들어서 보내줄게 근데 그 전까진 화면에 뭐 없다? SSR 
  }
}

// 각 페이지에 어떤 데이터를 넣을꺼야 ???????????????????
export const getStaticProps:GetStaticProps<{data:Photo | null}, Params> = async ({params}) => {
  const data = await fetchPhotoById(params!.id)
  return {
    props:{ data }
  }
}


function Detail ({data}:InferGetStaticPropsType<typeof getStaticProps>){

  const router = useRouter();

  console.log( router );
  
  if(router.isFallback) return <div className="p-4">데이터 로딩 중...</div>

  if(!data) return <div>이미지 로드 실패</div>;


  return (
    <div className="flex p-4 flex-col">
      <h2>작품 자세히 보기</h2>
      <h3>Image Id : {data.id}</h3>
      <Image
        src={data.download_url}
        alt={data.author}
        width={data.width}
        height={data.height}
        className="w-full h-auto"
      />
      <h3>Photo By : {data.author}</h3>
      <p>
        Image URL : <a href={data.url}>{data.url}</a>
      </p>
    </div>
  )
}


export default Detail;