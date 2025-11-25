'use client';

import Image from 'next/image';

type Facility = { title: string; image:string; item: string[]; }
const DATAS: Facility[] = [
    {
        title: '설계 및 해석 연구실',
        image: '/facility/image-01.png',
        item: ['고성능 위크스테이션 20대','CAD/CAE 소프트웨어 통합 경험', '위상최적화 전용 시스템', 'DfAM 설계 도구'],
    },
    {
        title: '생산 시설',
        image: '/facility/image-02.png',
        item: ['자동화된 생산 시설','고성늘 품질 제조','재료 전문가 지원'],
    },
    {
        title: '재료 연구실',
        image: '/facility/image-03.png',
        item: ['분말 특성 분석 장비','주사전자현미경 (SEM)', 'X선 회절분석기 (XRD)', '열처리 및 표현처리 시설'],
    },
    {
        title: '시험 평가실',
        image: '/facility/image-04.png',
        item: ['만능시험기 (UTM)','경도 시험기','3차원 측정기 (CMM)','표면 거칠기 측정기'],
    },
]

export function FacilityImageGrid() {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='grid grid-cols-1 md:grid-cols-4 gap-0'>
                {DATAS.map((item, index) => (
                    <div key={index} className='relative aspect-[360/454] w-full'>
                        <Image
                            src={item.image}
                            fill
                            alt={item.title}
                            className='object-cover'
                            sizes='(min-width:1440px) 25vw, (min-width:860px) 50vw, 100vw'
                        />

                        <div className='absolute inset-0 vignette-bottom-overlay'></div>

                        <div className='absolute inset-x-0 bottom-0 px-3 md:px-4 lg:px-5 pb-4 md:pb-6 lg:pb-8 text-left z-10'>
                            <h2 className='text-bold text-white text-18 md:text-22 lg:text-26 xl:text-30 pb-2 md:pb-3'>
                                {item.title}
                            </h2>
                            <div className='flex flex-col gap-1.5 md:gap-2 lg:gap-3'>
                                {item.item.map((subItem, subIndex) => (
                                    <p key={subIndex} className='text-white text-11 md:text-12 lg:text-13 leading-relaxed'>
                                        • {subItem}
                                    </p>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};