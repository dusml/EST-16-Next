import { Photo } from "@/types/photo";


const BASE = 'https://picsum.photos'

// 포토 리스트 가져오기 
export async function fetchPhotos ():Promise<Photo[]> {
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




