'use client'

export function KakaoMapTest() {
    const appkey = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;

    return (
        <div className="p-4 bg-yellow-100 rounded">
            <p className="font-bold">환경 변수 확인:</p>
            <p>NEXT_PUBLIC_KAKAO_JS_KEY: {appkey || '❌ 없음'}</p>
        </div>
    );
}
