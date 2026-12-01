import { Photo } from "@/types/photo";
import { cacheLife } from "next/cache";


const BASE = 'https://picsum.photos'

// 포토 리스트 가져오기 
// next16+ cache component

// cache   'use cache' 데이터를 저장해두고 동일 요청이 왔을 때 저장된 데이터를 보여줌.   getStaticProps + revalidate
// stream  틀은 미리 만들어 놓고, 데이터 부분은 요청을 받아서 흘려보냄                  getServerSideProps + 로딩 표시
// block   데이터 다 받을 때까지 기다렸다가 한 번에                                  getServerSideProps (진정한 상남자식)

export async function fetchPhotos ():Promise<Photo[]> {
  'use cache'
  cacheLife('hours')
  const res = await fetch(`${BASE}/v2/list?page=5&limit=10`);
  if(!res.ok) throw new Error(`photos fetch fail: ${res.status}`);
  return res.json();
}


export async function fetchPhotoById (id:string):Promise<Photo | null>{
  const res = await fetch(`${BASE}/id/${id}/info`);
  if(res.status === 404) return null;
  if(!res.ok) throw new Error(`photos fetch fail: ${res.status}`);
  return res.json();
}


export async function getRandomPhotos(count = 10): Promise<string[]> {
  return Promise.all(
    Array.from({ length: count }, () => fetch(`${BASE}/400/300`).then((res) => res.url)))
}

/*
  [추가 - 랜덤 이미지 요청과 Promise.all()]
  지정한 개수만큼 이미지를 요청하고 URL 배열을 반환한다.

  - count = 10 : 기본 이미지 요청 개수
  - Array.from() : count만큼 배열을 생성하고 콜백을 실행한다.
  - fetch() : 서버에 이미지를 요청한다.
  - then() : 응답 객체에서 이미지 URL을 꺼낸다.
  - Promise.all() : 모든 Promise가 완료될 때까지 기다린다.
  - Promise<string[]> : 문자열 배열을 결과로 가지는 Promise 타입

  여러 비동기 요청을 동시에 진행하여
  순차적으로 요청하는 것보다 대기 시간을 줄일 수 있다.

  단, 하나의 Promise라도 실패하면 Promise.all()은 reject된다.
*/
