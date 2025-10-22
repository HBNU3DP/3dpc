'use client';

import { HeroBackground } from "@/widgets/hero-background";
import { EduCards } from '@/widgets/education/edu-cards';
import CreateButton from "@/src/shared/ui/button";


export default function Education() {
    return (
        <>
            <div id="education" className="flex flex-col">
                <HeroBackground 
                    title="교육 및 지원"
                    description="3D프린팅 전문인력 양성과 기업 지원을 통해 산업 생태계 발전에 기여합니다"
                />
                {/* MARK: - PROGRAM */}
                <div className="my-14">
                    <span className="section-title-en">PROGRAM</span>
                    <h1 className="section-title-ko">전문인력 양성 프로그램</h1>
                    <p className="section-description">체계적인 교육과정으로 3D프린팅 전문가 양성</p>
                </div>

                {/* MARK: - Corporation */}
                <div className="my-14">
                    <span className="section-title-en">CORPORATION</span>
                    <h1 className="section-title-ko">기업 지원 프로그램</h1>
                    <p className="section-description">기업의 3D프린팅 도입과 활용을 전방위저긍로 지원</p>
                </div>

                {/* MARK: - EDUCATION */}
                <div className="my-14">
                    <span className="section-title-en">EDUCATION</span>
                    <h1 className="section-title-ko">전문인력 양성 교육</h1>
                    <p className="section-description mb-30">산업 현장에 필요한 전문인력 교육 프로그램 제공</p>
                    <EduCards />
                </div>
            </div>
        </>
    );
};
