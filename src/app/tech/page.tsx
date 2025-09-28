'use client';

import { HeroBackground } from '@/widgets/hero-background';

export default function Tech() {
    return(
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div id="tech" className='flex flex-col px-40'>
                <HeroBackground 
                    title='핵심 기술'
                    description='첨단 적층제조 기술로 산업의 패러다인을 바꾸는 혁신적인 솔루션을 제공합니다'
                />

                {/* MARK: - introduction */}
                <div>
                    <span className='section-title-en'>INTRODUCTION</span>
                </div>

                {/* MARK: - TECHNOLOGIE */}
                <div>
                    <span className='section-title-en'>TECHNOLOGIE</span>
                </div>

                {/* MARK: - PROCESS */}
                <div>
                    <span className='section-title-en'>PROCESS</span>
                </div>

                {/* MARK: - METAL */}
                <div>
                    <span className='section-title-en'>METAL</span>
                </div>

                {/* MARK: - EQUIPMENT */}
                <div>
                    <span className='section-title-en'>EQUIPMENT</span>
                </div>


                {/* MARK: - APPLICATION */}
                <div>
                    <span className='section-title-en'>APPLICATION</span>
                </div>
            </div>
        </>
    );
}