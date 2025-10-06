'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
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
    const [page, setPage] = useState<Number>(1);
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
            <div className='w-full flex flex-col gap-20'>
                {/* MARK: - 컨텐츠 영역 */}
                <div className='grid sm: grid-cols-2 lg:grid-cols-3 gap-7'>
                    {items.map((item,idx) => (
                        <div className='overflow-hidden card w-[357px] h-[296px]'>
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
                <div className='flex gap-2 justify-center items-center'>
                    {/* MARK: - 페이지 감소(-1)*/}
                    <button
                        type='button'
                        onClick={()=> go(page - 1)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="15" viewBox="0 0 8 15" fill="none">
                            <path d="M0.293945 6.50923C-0.0966797 6.89985 -0.0966797 7.53423 0.293945 7.92485L6.29395 13.9249C6.68457 14.3155 7.31895 14.3155 7.70957 13.9249C8.10019 13.5342 8.10019 12.8999 7.70957 12.5092L2.41582 7.21548L7.70645 1.92173C8.09707 1.5311 8.09707 0.896729 7.70645 0.506104C7.31582 0.115479 6.68145 0.115479 6.29082 0.506104L0.29082 6.5061L0.293945 6.50923Z" fill="#9F9F9F"/>
                        </svg>
                    </button>

                    {Array.from({ length: totalPages }).map((_,i) => {
                        const p = i + 1;
                        const active = p === page;
                        return (
                            <button
                                key={p}
                                type='button'
                                className={`py-2 px-3 rounded text-regular ${ active ? 'bg-text-point text-white' : ''}`} 
                                onClick={()=>go(p)}
                                aria-current={active ? 'page' : undefined}
                            >
                                {p}
                            </button>
                        )
                    })}

                    {/* MARK: - 페이지 증가(+1)*/}
                    <button
                        type='button'
                        onClick={()=>go(page+1)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="9" height="15" viewBox="0 0 9 15" fill="none">
                            <path d="M8.15977 6.50923C8.55039 6.89985 8.55039 7.53423 8.15977 7.92485L2.15977 13.9249C1.76914 14.3155 1.13477 14.3155 0.744141 13.9249C0.353516 13.5342 0.353516 12.8999 0.744141 12.5092L6.03789 7.21548L0.747266 1.92173C0.356641 1.5311 0.356641 0.896729 0.747266 0.506104C1.13789 0.115479 1.77227 0.115479 2.16289 0.506104L8.16289 6.5061L8.15977 6.50923Z" fill="#6B7280"/>
                        </svg>
                    </button>
                </div>
            </div>
        </>
    );
}


