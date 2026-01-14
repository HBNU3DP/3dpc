'use client'

import { useEffect, useRef, useState } from 'react';

declare global {
    interface Window {
        kakao: any;
    }
}

export function KakaoMapV2() {
    const mapRef = useRef<HTMLDivElement>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const KAKAO_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY || '0b86da8b9c22c4c8641c6267208b000a';

        // 이미 로드되어 있는지 확인
        if (window.kakao && window.kakao.maps) {
            initializeMap();
            return;
        }

        // 스크립트 로드
        const script = document.createElement('script');
        script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false`;
        script.async = true;

        script.onload = () => {
            window.kakao.maps.load(() => {
                setIsLoaded(true);
                initializeMap();
            });
        };

        script.onerror = () => {
            setError('Kakao 지도 스크립트 로드 실패');
            console.error('Failed to load Kakao Maps SDK');
        };

        document.head.appendChild(script);

        return () => {
            document.head.removeChild(script);
        };
    }, []);

    const initializeMap = () => {
        if (!mapRef.current || !window.kakao || !window.kakao.maps) return;

        const container = mapRef.current;
        const options = {
            center: new window.kakao.maps.LatLng(36.350633, 127.299841),
            level: 4
        };

        const map = new window.kakao.maps.Map(container, options);

        // 마커 추가
        const marker1Position = new window.kakao.maps.LatLng(36.348854, 127.300160);
        const marker1 = new window.kakao.maps.Marker({
            position: marker1Position
        });
        marker1.setMap(map);

        const marker2Position = new window.kakao.maps.LatLng(36.352838, 127.300631);
        const marker2 = new window.kakao.maps.Marker({
            position: marker2Position
        });
        marker2.setMap(map);
    };

    if (error) {
        return (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center rounded">
                <div className="text-center text-gray-500">
                    <p className="text-sm">{error}</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-2 px-4 py-2 text-xs bg-[#039CB9] text-white rounded hover:bg-[#027a91]"
                    >
                        새로고침
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={mapRef}
            className="w-full h-full rounded"
            style={{ minHeight: '360px' }}
        />
    );
}
