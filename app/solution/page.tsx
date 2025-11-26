'use client';

import { HeroBackground } from '@/widgets/hero-background';
import { ApplicationCards } from '@/widgets/solution/application-cards';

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
                    <div className='mb-14'>
                        <span className='section-title-en'>APPLICATION</span>
                        <h1 className='section-title-ko'>산업별 적용 사례</h1>
                        <p className='section-description mb-20'>다양한 산업 현장에 최적화된 적용 성과</p>
                        <ApplicationCards />
                    </div>

                    {/* MARK: - PROJECT */}
                    <div className='mb-14'>
                        <span className='section-title-en'>PROJECT</span>
                        <h1 className='section-title-ko'>주요 R&D 프로젝트</h1>
                        <p className='section-description mb-20'>국책과제 및 산학협력을 통한 핵심 기술 개발</p>

                        <div className="flex flex-col items-center justify-center py-20 md:py-28 lg:py-32">
                            <div className="w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 mb-6 text-[#DDDDDD]">
                                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                                    <path
                                        fill="currentColor"
                                        d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-text-default text-18 md:text-20 lg:text-24 text-semibold mb-2">
                                등록된 프로젝트가 없습니다
                            </h3>
                            <p className="text-text-description text-14 md:text-16 text-center">
                                현재 등록된 R&D 프로젝트가 없습니다.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
