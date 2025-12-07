'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Pagination } from "@/shared/ui/pagination";
import { Dropdown } from "@/shared/ui/dropdown";
import { GridSkeleton } from "@/shared/ui/skeleton";
import Button from '@/shared/ui/button';
import type { ResearchMaterial } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

// MARK: - 페이지 컨텐츠 수
const PAGE_SIZE = 10;

// MARK: - 정렬 옵션
const SORT_OPTIONS = [
	{ value: 'latest', label: '최신순' },
	{ value: 'oldest', label: '오래된순' },
];

type MaterialTypeOption = '논문' | '특허';

const MATERIAL_TYPE_OPTIONS: { value: MaterialTypeOption; label: string }[] = [
	{ value: '논문', label: '연구논문' },
	{ value: '특허', label: '특허' },
];

export function ResearchCards() {
    const router = useRouter();
    const [page, setPage] = useState<number>(1);
    const [materials, setMaterials] = useState<ResearchMaterial[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<string>('latest'); // 정렬 순서
    const [isMobile, setIsMobile] = useState<boolean>(false);
    const [activeMaterialType, setActiveMaterialType] = useState<MaterialTypeOption>('논문');

    // 토큰 확인 및 사용자 정보 추출
    useEffect(() => {
        const updateAuthState = () => {
            const token = localStorage.getItem('token');
            if (token) {
                const decoded = decodeToken(token);
                if (decoded) {
                    setIsAdmin(decoded.role === 'admin');
                    setUserId(decoded.userId);
                }
            } else {
                setIsAdmin(false);
                setUserId(null);
            }
        };

        updateAuthState();
        window.addEventListener('auth:changed', updateAuthState);
        return () => window.removeEventListener('auth:changed', updateAuthState);
    }, []);

    // 연구자료 목록 가져오기
    const fetchMaterials = async () => {
        try {
            setIsLoading(true);
            // 토큰이 있으면 Authorization 헤더에 포함 (권한별 필터링을 위해)
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token
                ? { 'Authorization': `Bearer ${token}` }
                : {};

            const response = await fetch('/api/research-material', { headers });

            if (!response.ok) {
                throw new Error('Failed to fetch research materials');
            }

            const result = await response.json();
            setMaterials(result.data || []);
        } catch (err) {
            console.error('Error fetching research materials:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMaterials();
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (!isMobile) {
            setActiveMaterialType('논문');
        }
    }, [isMobile]);

    // 논문과 특허 분리 후 각각 정렬
    const sortedPapers = useMemo(() => {
        const paperList = materials.filter(item => item.materialType === '논문');
        if (sortOrder === 'latest') {
            return paperList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        } else {
            return paperList.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        }
    }, [materials, sortOrder]);

    const sortedPatents = useMemo(() => {
        const patentList = materials.filter(item => item.materialType === '특허');
        if (sortOrder === 'latest') {
            return patentList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        } else {
            return patentList.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        }
    }, [materials, sortOrder]);

    // MARK: - 페이지네이션 계산 (전체 자료 기준)
    const totalPages = Math.ceil(materials.length / PAGE_SIZE);

    // 현재 페이지에 표시할 논문/특허 (각각 PAGE_SIZE/2개씩)
    const papers = useMemo(() => {
        const startIndex = (page - 1) * Math.ceil(PAGE_SIZE / 2);
        return sortedPapers.slice(startIndex, startIndex + Math.ceil(PAGE_SIZE / 2));
    }, [sortedPapers, page]);

    const patents = useMemo(() => {
        const startIndex = (page - 1) * Math.ceil(PAGE_SIZE / 2);
        return sortedPatents.slice(startIndex, startIndex + Math.ceil(PAGE_SIZE / 2));
    }, [sortedPatents, page]);

    const go = (newPage: number) => {
        setPage(newPage);
    };

    // === JSX ===
    return (
        <>
            {/* MARK: - 로딩 상태 */}
            {isLoading && (
                <GridSkeleton count={6} type="card" />
            )}

            {/* MARK: - 에러 상태 */}
            {!isLoading && error && (
                <div className="flex items-center justify-center py-20">
                    <div className="text-red-500 text-16">오류가 발생했습니다: {error}</div>
                </div>
            )}

            {/* MARK: - 빈 상태 */}
            {!isLoading && !error && materials.length === 0 && (
                <>
                    <div className="flex flex-col items-center justify-center py-20 md:py-28">
                        {/* 아이콘 */}
                        <div className="w-24 h-24 md:w-32 md:h-32 mb-6 text-[#DDDDDD]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                                <path
                                    fill="currentColor"
                                    d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
                                />
                            </svg>
                        </div>

                        <h3 className="text-text-default text-18 md:text-20 text-semibold mb-2">
                            등록된 연구자료가 없습니다
                        </h3>
                        <p className="text-text-description text-14 md:text-16 text-center">
                            현재 등록된 연구자료가 없습니다. 관리자에게 문의하세요.
                        </p>
                    </div>

                    {/* 빈 상태에서도 글 작성 버튼 표시 */}
                    {isAdmin && (
                        <footer className='flex justify-center relative'>
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/news/document')}>
                                <div className='vector-icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 24 24" fill="none">
                                        <path d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z" stroke="white" strokeWidth="1.25" strokeLinecap="round"/>
                                    </svg>
                                </div>
                                <p>글 작성</p>
                            </Button>
                        </footer>
                    )}
                </>
            )}



            {/* MARK: - 연구자료 목록 */}
            {!isLoading && !error && materials.length > 0 && (
                <div className='w-full flex flex-col'>
                    {/* 정렬 드롭다운 */}
					<div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
						<div className='w-full sm:w-[175px]'>
                            <Dropdown
                                options={SORT_OPTIONS}
                                value={sortOrder}
                                onChange={(value) => setSortOrder(value)}
                            />
                        </div>
                        {isMobile && (
                            <div className='w-full'>
                                <Dropdown
                                    options={MATERIAL_TYPE_OPTIONS}
                                    value={activeMaterialType}
                                    onChange={(value) => setActiveMaterialType(value as MaterialTypeOption)}
                                />
                            </div>
                        )}
                    </div>

                    {/* 연구자료 카드 */}
					<div className="w-full flex flex-col gap-6 md:flex-row md:gap-[37.5px]">
                        {/* 연구논문 섹션 */}
                        {(!isMobile || activeMaterialType === '논문') && (
                        <section id="doc-paper" className='flex-1'>
                            <div className='flex items-center gap-2 mb-4'>
								<div className='w-full aspect-[15/20] max-w-[18.75px]'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className='w-full' viewBox="0 0 15 20" fill="none">
                                        <g clipPath="url(#clip0_722_3644)">
                                            <path d="M2.5 0C1.12109 0 0 1.12109 0 2.5V17.5C0 18.8789 1.12109 20 2.5 20H12.5C13.8789 20 15 18.8789 15 17.5V6.25H10C9.30859 6.25 8.75 5.69141 8.75 5V0H2.5ZM10 0V5H15L10 0ZM4.375 10H10.625C10.9688 10 11.25 10.2812 11.25 10.625C11.25 10.9688 10.9688 11.25 10.625 11.25H4.375C4.03125 11.25 3.75 10.9688 3.75 10.625C3.75 10.2812 4.03125 10 4.375 10ZM4.375 12.5H10.625C10.9688 12.5 11.25 12.7812 11.25 13.125C11.25 13.4688 10.9688 13.75 10.625 13.75H4.375C4.03125 13.75 3.75 13.4688 3.75 13.125C3.75 12.7812 4.03125 12.5 4.375 12.5ZM4.375 15H10.625C10.9688 15 11.25 15.2812 11.25 15.625C11.25 15.9688 10.9688 16.25 10.625 16.25H4.375C4.03125 16.25 3.75 15.9688 3.75 15.625C3.75 15.2812 4.03125 15 4.375 15Z" fill="#2563EB"/>
                                        </g>
                                        <defs>
                                            <clipPath id="clip0_722_3644">
                                                <path d="M0 0H15V20H0V0Z" fill="white"/>
                                            </clipPath>
                                        </defs>
                                    </svg>
                                </div>
								<h1 className='text-[20px] font-semibold'>연구논문</h1>
                            </div>

                            <div className='flex flex-col gap-4'>
                                {papers.map((paper) => (
                                    <div key={paper.id} className='border border-[#E5E7EB] rounded-lg p-4 relative'>
                                        {/* 상태 뱃지 */}
                                        <div className="absolute top-2 right-2 flex flex-col gap-2">
											{paper.publishStatus === 'draft' && (
												<span className="inline-block px-2 py-1 rounded text-[12.5px] font-semibold bg-orange-500 text-white">
                                                    임시저장
                                                </span>
                                            )}
                                            {paper.publishStatus === 'private' && (
												<span className="inline-block px-2 py-1 rounded text-[12.5px] font-semibold bg-gray-500 text-white">
                                                    비공개
                                                </span>
                                            )}
                                        </div>

                                        <div className='flex items-start gap-3 mb-2'>
                                            <div className='w-full aspect-[18/16] max-w-[22.5px] mt-1'>
                                                <svg xmlns="http://www.w3.org/2000/svg" className='w-full' viewBox="0 0 18 16" fill="none">
                                                    <path d="M0 1.89286C0 0.848828 1.00898 0 2.25 0H7.875V3.78571C7.875 4.30921 8.37773 4.73214 9 4.73214H13.5V8.99107H6.1875C4.94648 8.99107 3.9375 9.8399 3.9375 10.8839V15.1429H2.25C1.00898 15.1429 0 14.294 0 13.25V1.89286ZM13.5 3.78571H9V0L13.5 3.78571ZM6.1875 10.4107H7.3125C8.39883 10.4107 9.28125 11.1531 9.28125 12.067C9.28125 12.9809 8.39883 13.7232 7.3125 13.7232H6.75V14.6696C6.75 14.9299 6.49687 15.1429 6.1875 15.1429C5.87813 15.1429 5.625 14.9299 5.625 14.6696V13.25V10.8839C5.625 10.6237 5.87813 10.4107 6.1875 10.4107ZM7.3125 12.7768C7.78008 12.7768 8.15625 12.4603 8.15625 12.067C8.15625 11.6736 7.78008 11.3571 7.3125 11.3571H6.75V12.7768H7.3125ZM10.6875 10.4107H11.8125C12.7441 10.4107 13.5 11.0466 13.5 11.8304V13.7232C13.5 14.507 12.7441 15.1429 11.8125 15.1429H10.6875C10.3781 15.1429 10.125 14.9299 10.125 14.6696V10.8839C10.125 10.6237 10.3781 10.4107 10.6875 10.4107ZM11.8125 14.1964C12.1219 14.1964 12.375 13.9835 12.375 13.7232V11.8304C12.375 11.5701 12.1219 11.3571 11.8125 11.3571H11.25V14.1964H11.8125ZM14.625 10.8839C14.625 10.6237 14.8781 10.4107 15.1875 10.4107H16.875C17.1844 10.4107 17.4375 10.6237 17.4375 10.8839C17.4375 11.1442 17.1844 11.3571 16.875 11.3571H15.75V12.3036H16.875C17.1844 12.3036 17.4375 12.5165 17.4375 12.7768C17.4375 13.0371 17.1844 13.25 16.875 13.25H15.75V14.6696C15.75 14.9299 15.4969 15.1429 15.1875 15.1429C14.8781 15.1429 14.625 14.9299 14.625 14.6696V12.7768V10.8839Z" fill="#EF4444"/>
                                                </svg>
                                            </div>
                                            <div className='flex-1'>
                                                <h2 className='text-[17.5px] font-medium text-[#111827] mb-1'>{paper.title}</h2>
                                                <div className='text-[16.25px] text-[#6B7280] space-y-0.5'>
                                                    <p>{paper.publication}, {new Date(paper.publishedDate).getFullYear()}</p>
                                                    <p>{paper.firstAuthor}</p>
                                                    <p className='text-[12px] text-[#9CA3AF]'>등록일: {new Date(paper.createdAt).toLocaleDateString('ko-KR')}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {papers.length === 0 && (
                                    <div className='text-center py-8 text-[#9CA3AF] text-[17.5px]'>
                                        등록된 연구논문이 없습니다
                                    </div>
                                )}
                            </div>
                        </section>
                        )}

                        {/* 특허 섹션 */}
                        {(!isMobile || activeMaterialType === '특허') && (
                        <section id="doc-patent" className='flex-1'>
                            <div className='flex items-center gap-2 mb-4'>
								<div className='w-full aspect-[15/20] max-w-[18.75px]'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-full" viewBox="0 0 20 20" fill="none">
                                        <g clipPath="url(#clip0_722_3687)">
                                            <path d="M8.24183 0.285165C8.00746 0.0390716 7.65589 -0.0546785 7.32777 0.0312591C6.99964 0.117197 6.74574 0.378915 6.6598 0.70704L6.04261 3.14845L3.62074 2.46485C3.29261 2.3711 2.94105 2.46485 2.70277 2.70313C2.46449 2.94142 2.37074 3.29298 2.46449 3.6211L3.14808 6.04298L0.706674 6.66407C0.378549 6.7461 0.120737 7.00392 0.0308928 7.33204C-0.0589509 7.66017 0.0387053 8.00782 0.284799 8.2422L2.08949 10L0.284799 11.7578C0.0387053 11.9922 -0.0550447 12.3438 0.0308928 12.6719C0.11683 13 0.378549 13.2539 0.706674 13.3399L3.14808 13.957L2.46449 16.3789C2.37074 16.707 2.46449 17.0586 2.70277 17.2969C2.94105 17.5352 3.29261 17.6289 3.62074 17.5352L6.04261 16.8516L6.6598 19.293C6.74183 19.6211 6.99964 19.8789 7.32777 19.9688C7.65589 20.0586 8.00355 19.9609 8.24183 19.7188L9.99964 17.9141L11.7575 19.7188C11.9957 19.9609 12.3434 20.0586 12.6715 19.9688C12.9996 19.8789 13.2535 19.6211 13.3395 19.293L13.9567 16.8516L16.3785 17.5352C16.7067 17.6289 17.0582 17.5352 17.2965 17.2969C17.5348 17.0586 17.6285 16.707 17.5348 16.3789L16.8512 13.957L19.2926 13.3399C19.6207 13.2578 19.8785 13 19.9684 12.6719C20.0582 12.3438 19.9606 11.9961 19.7184 11.7578L17.9137 10L19.7184 8.2422C19.9606 8.00392 20.0582 7.65626 19.9684 7.32813C19.8785 7.00001 19.6207 6.7461 19.2926 6.66017L16.8512 6.04298L17.5348 3.6211C17.6285 3.29298 17.5348 2.94142 17.2965 2.70313C17.0582 2.46485 16.7067 2.3711 16.3785 2.46485L13.9567 3.14845L13.3356 0.70704C13.2535 0.378915 12.9957 0.121103 12.6676 0.0312591C12.3395 -0.0585847 11.9918 0.0390716 11.7575 0.285165L9.99964 2.08985L8.24183 0.285165Z" fill="#16A34A"/>
                                        </g>
                                        <defs>
                                            <clipPath id="clip0_722_3687">
                                                <path d="M0 0H20V20H0V0Z" fill="white"/>
                                            </clipPath>
                                        </defs>
                                    </svg>
                                </div>
								<h1 className='text-[20px] font-semibold'>특허</h1>
                            </div>

                            <div className='flex flex-col gap-4'>
                                {patents.map((patent) => (
                                    <div key={patent.id} className='border border-[#E5E7EB] rounded-lg p-4 relative'>
                                        {/* 상태 뱃지 */}
                                        <div className="absolute top-2 right-2 flex flex-col gap-2">
											{patent.publishStatus === 'draft' && (
												<span className="inline-block px-2 py-1 rounded text-[12.5px] font-semibold bg-orange-500 text-white">
                                                    임시저장
                                                </span>
                                            )}
                                            {patent.publishStatus === 'private' && (
												<span className="inline-block px-2 py-1 rounded text-[12.5px] font-semibold bg-gray-500 text-white">
                                                    비공개
                                                </span>
                                            )}
                                        </div>

                                        <div className='flex items-start gap-3 mb-2'>
                                            <div className='w-full aspect-square max-w-[22.5px] mt-1'>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-full" viewBox="0 0 20 20" fill="none">
                                                    <g clipPath="url(#clip0_patent)">
                                                        <path d="M8.24183 0.285165C8.00746 0.0390716 7.65589 -0.0546785 7.32777 0.0312591C6.99964 0.117197 6.74574 0.378915 6.6598 0.70704L6.04261 3.14845L3.62074 2.46485C3.29261 2.3711 2.94105 2.46485 2.70277 2.70313C2.46449 2.94142 2.37074 3.29298 2.46449 3.6211L3.14808 6.04298L0.706674 6.66407C0.378549 6.7461 0.120737 7.00392 0.0308928 7.33204C-0.0589509 7.66017 0.0387053 8.00782 0.284799 8.2422L2.08949 10L0.284799 11.7578C0.0387053 11.9922 -0.0550447 12.3438 0.0308928 12.6719C0.11683 13 0.378549 13.2539 0.706674 13.3399L3.14808 13.957L2.46449 16.3789C2.37074 16.707 2.46449 17.0586 2.70277 17.2969C2.94105 17.5352 3.29261 17.6289 3.62074 17.5352L6.04261 16.8516L6.6598 19.293C6.74183 19.6211 6.99964 19.8789 7.32777 19.9688C7.65589 20.0586 8.00355 19.9609 8.24183 19.7188L9.99964 17.9141L11.7575 19.7188C11.9957 19.9609 12.3434 20.0586 12.6715 19.9688C12.9996 19.8789 13.2535 19.6211 13.3395 19.293L13.9567 16.8516L16.3785 17.5352C16.7067 17.6289 17.0582 17.5352 17.2965 17.2969C17.5348 17.0586 17.6285 16.707 17.5348 16.3789L16.8512 13.957L19.2926 13.3399C19.6207 13.2578 19.8785 13 19.9684 12.6719C20.0582 12.3438 19.9606 11.9961 19.7184 11.7578L17.9137 10L19.7184 8.2422C19.9606 8.00392 20.0582 7.65626 19.9684 7.32813C19.8785 7.00001 19.6207 6.7461 19.2926 6.66017L16.8512 6.04298L17.5348 3.6211C17.6285 3.29298 17.5348 2.94142 17.2965 2.70313C17.0582 2.46485 16.7067 2.3711 16.3785 2.46485L13.9567 3.14845L13.3356 0.70704C13.2535 0.378915 12.9957 0.121103 12.6676 0.0312591C12.3395 -0.0585847 11.9918 0.0390716 11.7575 0.285165L9.99964 2.08985L8.24183 0.285165Z" fill="#16A34A"/>
                                                    </g>
                                                    <defs>
                                                        <clipPath id="clip0_patent">
                                                            <path d="M0 0H20V20H0V0Z" fill="white"/>
                                                        </clipPath>
                                                    </defs>
                                                </svg>
                                            </div>
                                            <div className='flex-1'>
                                                <h2 className='text-[17.5px] font-medium text-[#111827] mb-1'>{patent.title}</h2>
                                                <div className='text-[16.25px] text-[#6B7280] space-y-0.5'>
                                                    <p>{patent.publication}, {new Date(patent.publishedDate).getFullYear()}</p>
                                                    <p>{patent.firstAuthor}</p>
                                                    <p className='text-[15px] text-[#9CA3AF]'>등록일: {new Date(patent.createdAt).toLocaleDateString('ko-KR')}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {patents.length === 0 && (
                                    <div className='text-center py-8 text-[#9CA3AF] text-[17.5px]'>
                                        등록된 특허가 없습니다
                                    </div>
                                )}
                            </div>
                        </section>
                        )}
                    </div>

                    {/* 페이지네이션 */}
                    {totalPages > 0 && (
                        <div className="flex justify-center mt-8">
                            <Pagination page={page} totalPages={totalPages} onChange={go} />
                        </div>
                    )}

                    {/* 글 작성 버튼 */}
                    {isAdmin && (
                        <footer className='flex justify-center relative mt-8'>
                            <Button status='create' className='absolute right-0' onClick={() => router.push('/news/document')}>
                                <div className='vector-icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 24 24" fill="none">
                                        <path d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z" stroke="white" strokeWidth="1.25" strokeLinecap="round"/>
                                    </svg>
                                </div>
                                <p>글 작성</p>
                            </Button>
                        </footer>
                    )}
                </div>
            )}
        </>
    );
};
