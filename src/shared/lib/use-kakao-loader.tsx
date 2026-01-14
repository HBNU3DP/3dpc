import { useKakaoLoader as useKakaoLoaderOrigin } from 'react-kakao-maps-sdk';

export default function useKakaoLoader() {
    const appkey = process.env.NEXT_PUBLIC_KAKAO_JS_KEY || "";

    if (!appkey) {
        console.error('NEXT_PUBLIC_KAKAO_JS_KEY is not defined');
    }

    useKakaoLoaderOrigin({
        appkey,
        libraries: ["clusterer", "drawing", "services"],
    });
}