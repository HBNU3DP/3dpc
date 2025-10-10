'use client';
import Image from 'next/image';
import Link from 'next/link';

export function Navigation() {
    return (
        <header className='absolute inset-x-0 top-0 z-50'>
            <div className='mx-40 flex justify-between items-center py-6 border-b border-white/20'>
                {/* MARK: - 로고 */}
                    <Link 
                        href="/"
                        className='flex text-white items-center justify-center'
                    >
                        <Image
                            src={'/logo-3dp.svg'}
                            alt='logo'
                            width={42}
                            height={49}
                        />
                        <h1 className='text-semibold text-26 ml-3'>스마트 3D프린팅 센터</h1>
                    </Link>
                    {/* MARK: - 버튼 */}
                    <div className='flex gap-9 text-16 text-text-default'>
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