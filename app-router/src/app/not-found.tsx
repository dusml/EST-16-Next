import Link from "next/link";

export default function NotFound() {
  return (
    <div className="p-10 text-center">
      <h2 className="text-2xl font-bold">🚨 페이지를 찾을 수 없어요 🚨</h2>
      <Link href="/" className="mt-4 inline-block underline">
        홈으로
      </Link>
    </div>
  );
}