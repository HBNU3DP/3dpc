'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Pagination } from '@/shared/ui/pagination';
import education from '../../../data/education.json';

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

                {/* MARK: - 페이지 버튼*/}
                <Pagination
                    page={page}
                    totalPages={totalPages}
                    onChange={go}
                />
            </div>
        </>
    );
}
