'use client';

import Image from 'next/image';

interface HeroBackgroundTextProps {
    title: string;
    description: string;
};

export function HeroBackground({ title, description}: HeroBackgroundTextProps) {
    // === JSX ===
    return (
        <>
            <div className='relative h-[40svh] md:h-[50svh] full-bleed'>
                <Image 
                    src={'/hero-bg.png'}
                    alt='background'
                    fill
                    priority
                    sizes='100vw'
                    className='object-cover'
                />
                {/* 비네트 */}
                <div className='vignette-overlay'></div>
                {/* 텍스트 */}
                <div className='text-white absolute left-1/2 top-1/2 text-center z-10 -translate-x-1/2 -translate-y-1/2 gap-5'>
                    <h1 className='text-extrabold text-30 md:text-40 lg:text-45'>{title}</h1>
                    <p className='text-default text-12 md:text-16 lg:text-20 whitespace-pre-line'>{description}</p>
                </div>
            </div>
        </>
    );
};