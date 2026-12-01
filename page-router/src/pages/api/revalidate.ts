import type { NextApiRequest, NextApiResponse } from "next";

type Data =
  | { success: true; message: string; timestamp: string; path: string }
  | { success: false; message: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  try {
    await res.revalidate("/");
    return res.json({
      success: true,
      message: "✨ 모든 데이터가 갱신되었습니다! 캐시가 반짝반짝 새로워졌어요 ✨",
      timestamp: new Date().toISOString(),
      path: "/",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "💥 아쉽지만, 리빌드가 실패했어요... 다시 시도해보세요!",
    });
  }
}