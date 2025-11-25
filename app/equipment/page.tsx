'use client';

import { HeroBackground } from "@/widgets/hero-background";
import { FacilityImageGrid } from '@/widgets/equipment/facility-image-grid';
import { EquipmentList } from '@/widgets/equipment/equipment-list';


export default function Equipment() {
    return (
        <>
            <div id="equipment" className="flex flex-col">
                <HeroBackground
                    title="장비 및 시설"
                    description="최첨단 3D프린팅 장비와 연구시설로 차세대 적층제조 기술을 선도합니다"
                />
                {/* MARK: - EQUIPMENT */}
                <div className="my-14">
                    <span className='section-title-en'>EQUIPMENT</span>
                    <h1 className="section-title-ko">보유 장비</h1>
                    <p className="section-description mb-12">산업 현장과 동일한 수준의 전문 장비를 보유</p>

                    <EquipmentList />
                </div>

                {/* MARK: - FACILITY */}
                <div className="my-14">
                    <span className='section-title-en'>FACILITY</span>
                    <h1 className="section-title-ko">연구 및 실험 시설</h1>
                    <p className="section-description mb-12.5">체계적인 연구개발을 위한 전문 시설 운영</p>
                    <FacilityImageGrid />
                </div>


            </div>

        </>
    );
};
