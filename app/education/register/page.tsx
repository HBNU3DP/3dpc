'use client';

import { HeroBackground } from "@/widgets/hero-background";

const API_ENDPOINT = '/api/education';



export default function EducationRegister() {

    return (
        <>
            {/* MARK: - 페이지 타이틀 */}
            <header>
                <HeroBackground 
                    title="교육 및 지원"
                    description="3D프린팅 전문인력 양성과 기업 지원을 통해 산업 생태계 발전에 기여합니다"
                />
                <p className="section-title-en">MANAGEMENT</p>
                <h1 className="section-title-ko">교육 등록 및 관리</h1>
                <p className="section-description">교육 사진 및 내용을 등록하고 관리합니다.</p>
            </header>

            <main>
                {/* MARK: - 기본 정보 위젯*/}

                {/* MARK: - 교육 내용 위젯*/}

                {/* MARK: - 추가 정보 위젯*/}
            </main>

            
            <footer>
                {/* MARK: - 버튼 위젯 */}
            </footer>

        </>
    );
}