'use client'

import { Map, MapMarker } from "react-kakao-maps-sdk";
import useKakaoLoader from "@/shared/components/use-kakao-loader";

// TODO: - 반응형 도입
export function KakaoMap() {
    useKakaoLoader();

    // === JSX === 
    return (
        <Map // 지도를 표시할 Container
            id="map"
            center={{
                // 지도의 중심좌표
                lat: 36.350633,
                lng: 127.299841,
            }}
            style={{
                // 지도의 크기
                width: "100%",
                height: "100%",
            }}
            level={4} // 지도의 확대 레벨
            className="rounded"    
        >
            <MapMarker position={{ lat: 36.348854, lng: 127.300160}}></MapMarker>
            <MapMarker position={{ lat: 36.352838, lng: 127.300631}}></MapMarker>
        </Map>
    )
}
