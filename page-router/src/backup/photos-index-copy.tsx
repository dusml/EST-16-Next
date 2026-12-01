import { Photo } from "@/types/photo"
import { fetchPhotos } from "@/utils/photos";
import Head from "next/head"
import Link from "next/link";
import { useEffect, useState } from "react";



function Page() {

  const [data, setData] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  
  useEffect(()=>{
    fetchPhotos()
    .then(setData) // .then(res => setData(res))
    .finally(() => setLoading(false));
  },[])


  return (
    <>
      <Head>
        <title>VISTA | Photos</title>
      </Head>
      { 
      loading ? 
      (<p className="p-4">사진 불러오는 중...</p>)
      : (
        <ul className="grid grid-cols-2 gap-4 p-4">
          {
            data.map((p)=>(
              <li key={p.id} className="mb-4">
                <Link href={`/photos/${p.id}`}>
                  <img src={p.download_url} alt={p.author} className="w-full h-auto" />
                </Link>
                <span className="block truncate">작가 : {p.author}</span>
              </li>
            ))
          }
        </ul>
      )
    }
      
    </>
  )
}
export default Page