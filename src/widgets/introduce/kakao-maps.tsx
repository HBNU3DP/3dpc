'use client'

import { useState } from "react";
import { Map, MapMarker } from "react-kakao-maps-sdk";
import useKakaoLoader from "@/shared/lib/use-kakao-loader";

export function KakaoMap() {
    useKakaoLoader();
    const [isError, setIsError] = useState(false);

    if (isError) {
        return (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center rounded">
                <div className="text-center text-gray-500">
                    <p className="text-sm">지도를 불러올 수 없습니다.</p>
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

    // === JSX ===
    return (
        <Map
            id="map"
            center={{
                lat: 36.350633,
                lng: 127.299841,
            }}
            style={{
                width: "100%",
                height: "100%",
            }}
            level={4}
            className="rounded"
            onCreate={() => console.log('Map created successfully')}
            onError={(error) => {
                console.error('Kakao Map Error:', error);
                setIsError(true);
            }}
        >
            <MapMarker position={{ lat: 36.348854, lng: 127.300160}} />
            <MapMarker position={{ lat: 36.352838, lng: 127.300631}} />
        </Map>
    );
}
