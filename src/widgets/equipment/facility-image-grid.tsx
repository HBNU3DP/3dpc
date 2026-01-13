'use client';

import Image from 'next/image';

type Facility = { title: string; image:string; item: string[]; }
const DATAS: Facility[] = [
    {
        title: 'S5 산학연협동관',
        image: '/facility/s5.jpg',
        item: [],
    },
    {
        title: 'N11 창의혁신관',
        image: '/facility/n11.jpg',
        item: [],
    },
    {
        title: 'N13 그린에너지관',
        image: '/facility/n13.jpg',
        item: [],
    },
]

export function FacilityImageGrid() {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-0'>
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

                        <div className='absolute inset-x-0 bottom-0 px-3 md:px-4 pb-4 md:pb-6 text-left z-10'>
                            <h2 className='text-bold text-white text-18 md:text-22 xl:text-30 pb-2 md:pb-3'>
                                {item.title}
                            </h2>
                            <div className='flex flex-col gap-1.5 md:gap-2'>
                                {item.item.map((subItem, subIndex) => (
                                    <p key={subIndex} className='text-white text-11 md:text-12 leading-relaxed'>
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
