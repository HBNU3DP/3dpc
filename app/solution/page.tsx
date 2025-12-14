'use client';

import { HeroBackground } from '@/widgets/hero-background';
import { ApplicationCards } from '@/widgets/solution/application-cards';
import { ProjectCards } from '@/widgets/solution/project-cards';

export default function Solution() {
    return (
        <>
            <div id="solution" className="flex flex-col">
                <HeroBackground
                    title='산업별 적용사례'
                    description={`다양한 산업 분야의 혁신적인 3D프린팅 적용 사례와 주요 R&D 프로젝트를 통해\n실질적인 기술 솔루션과 성공 스토리를 확인하세요`}
                />
                <div className='py-14'>
                    {/* MARK: - APPLICATION */}
                    <div className='mb-14'>
                        <ApplicationCards />
                    </div>

                    
                </div>
            </div>
        </>
    );
};
