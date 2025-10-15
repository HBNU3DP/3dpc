'use client';

import Image from 'next/image';
import Link from 'next/link';

// FIXME: 모바일 전용 햄버거 버튼 형태 nav 필요
export function Navigation() {
    return (
        <header className='absolute inset-x-0 top-0 z-50'>
            <div className='mx-10 md:mx-20 lg:mx-40 flex justify-between items-center py-6 border-b border-white/20'>
                {/* MARK: - 로고 */}
                    <Link 
                        href="/"
                        className='flex text-white items-center justify-center'
                    >   
                    <div>
                        <Image
                            src={'/logo-3dp.svg'}
                            alt='logo'
                            width={42}
                            height={49}
                        />
                    </div>
                        
                        <h1 className='text-semibold text-[16px] lg:text-[26px] ml-1 lg:ml-3'>스마트 3D프린팅 센터</h1>
                    </Link>
                    {/* MARK: - 버튼 */}
                    <div className='flex gap-9 text-[12px] lg:text-16 text-text-default'>
                        <div className='flex text-white justify-center'>
                            <Link href="/introduce">사업단 소개</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/tech">핵심 기술</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href='/solution'>솔루션 및 사례</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/equipment">장비 및 시설</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/education">교육 및 지원</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/news">소식 및 자료</Link>
                        </div>
                    </div>
            </div>
        </header>
    );
}
