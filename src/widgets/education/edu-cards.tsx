'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Pagination } from '@/shared/ui/pagination';
import education from '../../../data/education.json';
import Button from '@/src/shared/ui/button';
import { useRouter } from 'next/navigation';

type EduItem = {
    image: string;
    title: string;
    category: string;
    date: string;
    count: string;
};

// MARK: - 페이지 컨텐츠 수
const PAGE_SIZE = 6;

export function EduCards() {
    const [page, setPage] = useState<number>(1);
    const totalPages = Math.ceil((education as EduItem[]).length / PAGE_SIZE) || 1;

    // 현재 페이지 아이템 추출
    const items = useMemo(()=>{
        const start = (page-1) * PAGE_SIZE; // 데이터 시작 인덱스
        return (education as EduItem[]).slice(start, start + PAGE_SIZE)
    }, [page]);

    // 페이지 이동 함수
    const go = (p: number) => {
        const clamped = Math.min(Math.max(1,p), totalPages);
        setPage(clamped);
    };

    const router = useRouter();
    // === JSX ===
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='w-full flex flex-col gap-20'>
                {/* MARK: - 컨텐츠 영역 */}
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7'>
                    {items.map((item,idx) => (
                        <div className='overflow-hidden card w-full h-auto'>
                            <div className='aspect-[349/169] relative mb-4'>
                                <Image 
                                    src={item.image}
                                    alt={'image-alt.png'}
                                    fill
                                    className='rounded object-cover'
                                />
                            </div>
                            
                            {/* MARK: - 텍스트 */}
                            <>
                                <h3 className='mb-4'>{item.title}</h3>
                                <div className='text-[#414141] text-[11px] text-light'>
                                    <span className='block'>{item.category}</span>
                                    <span className='block'>{item.date}</span>
                                    <span className='block'>{item.count}</span>
                                </div>
                            </>

                        </div>
                    ))}
                </div>

                {/* MARK: - 페이지 버튼 + 글쓰기 버튼*/}
                <footer className='flex justify-center relative'>
                    <Pagination
                        page={page}
                        totalPages={totalPages}
                        onChange={go}
                    />

                    { localStorage.getItem("token") &&
                        <Button status="create" className='absolute right-0' onClick={() => router.push('education/register')}>
                        <div className='vector-icon'>
                            <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 24 24" fill="none">
                                <path d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z" stroke="white" stroke-width="1.25" stroke-linecap="round"/>
                            </svg>
                        </div>
                        <p>글 작성</p>
                        </Button>
                    }
                </footer>
            </div>
        </>
    );
}
