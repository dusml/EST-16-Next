import { fetchPhotos } from "@/utils/photos"
import type { Metadata } from "next"
import Image from "next/image";
import Link from "next/link";


export const metadata: Metadata = {
  title: 'VISTA | Photos'
}


async function Page() {

  const data = await fetchPhotos();
  // console.log(data);

  return (
    <ul className="grid grid-cols-2 gap-4 p-4">
  {
    data.map((p, i) => (
      <li key={p.id} className="mb-4">
        <Link href={`/photos/${p.id}`}>
          <Image
            src={p.download_url}
            alt={p.author}
            width={300}
            height={200}
            sizes="50vw"
            loading={i < 2 ? 'eager' : 'lazy'} // 이미지 많을 때 list
            // preload // 상세페이지에 가장 큰 이미지가 1개 있을 때 LCP
            className="w-full h-auto"
          />
        </Link>
        <span className="block truncate">작가 : {p.author}</span>
      </li>
    ))
  }
</ul>
  )
}

export default Page