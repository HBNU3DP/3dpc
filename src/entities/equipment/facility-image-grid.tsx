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
            <div className='flex gap-0'>
                {DATAS.map((item, _) => (
                    <div className='relative aspect-[360/454] flex-1'>
                        <Image
                            src={item.image}
                            fill
                            alt='image'
                            className='object-cover'
                            sizes='(min-width:1280px) 25vw, (min-width:768px) 50vw, 100vw'
                        />
                        
                        <div className='absolute inset-0 vignette-bottom-overlay'></div>

                        <div className='absolute inset-x-0 px-4 text-left z-10 top-1/2'>
                            <h2 className='text-bold text-white text-30 pb-3'>{item.title}</h2>
                            <div className='flex flex-col gap-3'>
                                {item.item.map((item, _) => (
                                <p className='text-white text-text-default text-13'>• {item}</p>
                            ))}
                            </div>
                        </div>
                    </div>
                ))}
                
            </div>
        </>
    );
};