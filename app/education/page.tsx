'use client';

import { HeroBackground } from "@/widgets/hero-background";
import { EduCards } from '@/widgets/education/edu-cards';
import CreateButton from "@/shared/ui/button";


export default function Education() {
    return (
        <>
            <div id="education" className="flex flex-col">
                <HeroBackground 
                    title="전문 교육"
                    description="3D프린팅 전문인력 양성과 기업 지원을 통해 산업 생태계 발전에 기여합니다"
                />
                
                <div className="my-14">
                    <EduCards />
                </div>
            </div>
        </>
    );
};
