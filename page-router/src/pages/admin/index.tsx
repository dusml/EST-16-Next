import { useState } from "react";

// on-demand ISR

// demand 요청,요구
// on ~에 따라

function Admin() {

  const [msg, setMsg] = useState('');
  const [time, setTime] = useState('');
  const [pending, setPending] = useState(false);
  

  const handleRevalidate = async () => {
    
    setPending(true);

    try{
      const res = await fetch('/api/revalidate',{method:'POST'});
      const data = await res.json();
      setMsg(data.message)
      setTime(data.timestamp ?? '')
      console.log('revalidate!!!');
    }
    finally{
      setPending(false)
    }
  }

  return (
    <div className="p-8">
      <button 
        disabled={pending}
        onClick={handleRevalidate} 
        className="px-4 py-2 bg-blue-500 text-white font-bold rounded disabled:opacity-50">
        {pending ? '⏳ 데이터 갱신중' : '🔄 캐시 갱신하기'}
      </button>
      {msg && <p className="mt-4">{msg}</p>}
      {time && <p className="mt-4">{time}</p>}
    </div>
  )
}
export default Admin