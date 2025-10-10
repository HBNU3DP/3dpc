'use client';

import { HeroBackground } from '@/widgets/hero-background';
import { PrintingCards } from '@/widgets/solution/printing-contents-card';

export default function Solution() {
    return (
        <>
            <div id="solution" className="flex flex-col">
                <HeroBackground 
                    title='솔루션 및 사례'
                    description={`다양한 산업 분야의 혁신적인 3D프린팅 적용 사례와 주요 R&D 프로젝트를 통해\n실질적인 기술 솔루션과 성공 스토리를 확인하세요`}
                />
                <div className='py-14'>
                    {/* MARK: - APPLICATION */}
                    <div>
                        <span className='section-title-en'>APPLICATION</span>
                        <h1 className='section-title-ko'>산업별 적용 사례</h1>
                        <p className='section-description'>다양한 산업 현장에 최적화된 적용 성과</p>
                    </div>

                    {/* MARK: - PROJECT */}
                    <div>
                        <span className='section-title-en'>PROJECT</span>
                        <h1 className='section-title-ko'>주요 R&D 프로젝트</h1>
                        <p className='section-description'>국책과제 및 산학협력을 통한 핵심 기술 개발</p>
                    </div>

                    {/* MARK: - OUTPUT */}
                    <div className=''>
                        <span className='section-title-en'>OUTPUT</span>
                        <h1 className='section-title-ko'>3D프린팅 출력물</h1>
                        <p className='section-description mb-12'>다양한 분야에서 제작된 고품질 3D프린팅 성과</p>
                        <PrintingCards />
                    </div>
                    
                </div>
            </div>
        </>
    );
};
