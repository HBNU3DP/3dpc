'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Pagination } from "@/shared/ui/pagination";
import { Dropdown } from "@/shared/ui/dropdown";
import { GridSkeleton } from "@/shared/ui/skeleton";
import Button from '@/shared/ui/button';
import type { Notice } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';
import { getCategoryLabel, getCategoryColor } from '@/shared/lib/category-mapper';

// MARK: - 페이지 컨텐츠 수 (2행 3열 = 6개)
const PAGE_SIZE = 6;

// MARK: - 정렬 옵션
const SORT_OPTIONS = [
    { value: 'latest', label: '최신순' },
    { value: 'oldest', label: '오래된순' }
];

// MARK: - 카테고리 필터 옵션
const CATEGORY_OPTIONS = [
    { value: 'all', label: '전체' },
    { value: '연구활동', label: '연구활동' },
    { value: '교육', label: '교육' },
    { value: '산학협력', label: '산학협력' },
    { value: '학술발표', label: '학술발표' },
    { value: '장비도입', label: '장비도입' },
    { value: '인력양성', label: '인력양성' }
];

export function NoticeCards() {
    const router = useRouter();
    const [page, setPage] = useState<number>(1);
    const [notices, setNotices] = useState<Notice[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<string>('latest'); // 정렬 순서
    const [selectedCategory, setSelectedCategory] = useState<string>('all'); // 카테고리 필터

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

    // 공지사항 목록 가져오기
    const fetchNotices = async () => {
        try {
            setIsLoading(true);
            // 토큰이 있으면 Authorization 헤더에 포함 (권한별 필터링을 위해)
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token
                ? { 'Authorization': `Bearer ${token}` }
                : {};

            const response = await fetch('/api/notices', { headers });

            if (!response.ok) {
                throw new Error('Failed to fetch notices');
            }

            const result = await response.json();
            setNotices(result.data || []);
        } catch (err) {
            console.error('Error fetching notices:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotices();
    }, []);

    // 게시 기간 필터링 (API에서 권한별 필터링 완료, 클라이언트에서는 날짜만 체크)
    const visibleNotices = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        return notices.filter(notice => {
            // 게시 기간 체크 (인증된 사용자는 모든 공지사항 볼 수 있음, 비인증 사용자만 날짜 필터링)
            if (!userId && notice.startDate && notice.endDate) {
                const startDate = new Date(notice.startDate);
                const endDate = new Date(notice.endDate);
                startDate.setHours(0, 0, 0, 0);
                endDate.setHours(23, 59, 59, 999);

                if (now < startDate || now > endDate) {
                    return false;
                }
            }
            return true;
        });
    }, [notices, userId]);

    // 게시물 만료 여부 체크 함수
    const isExpired = (notice: Notice): boolean => {
        if (!notice.endDate) return false;
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const endDate = new Date(notice.endDate);
        endDate.setHours(23, 59, 59, 999);
        return now > endDate;
    };

    // 카테고리 필터링
    const categoryFilteredNotices = useMemo(() => {
        if (selectedCategory === 'all') {
            return visibleNotices;
        }
        return visibleNotices.filter(notice => notice.category === selectedCategory);
    }, [visibleNotices, selectedCategory]);

    // 정렬 적용
    const sortedNotices = useMemo(() => {
        const sorted = [...categoryFilteredNotices];
        if (sortOrder === 'latest') {
            // 최신순: 최근 날짜가 먼저
            sorted.sort((a, b) => {
                const dateA = new Date(a.publishedAt || a.createdAt).getTime();
                const dateB = new Date(b.publishedAt || b.createdAt).getTime();
                return dateB - dateA;
            });
        } else if (sortOrder === 'oldest') {
            // 오래된순: 오래된 날짜가 먼저
            sorted.sort((a, b) => {
                const dateA = new Date(a.publishedAt || a.createdAt).getTime();
                const dateB = new Date(b.publishedAt || b.createdAt).getTime();
                return dateA - dateB;
            });
        }
        return sorted;
    }, [categoryFilteredNotices, sortOrder]);

    // MARK: - 페이지네이션 계산 (정렬된 데이터 기준)
    const totalPages = Math.ceil(sortedNotices.length / PAGE_SIZE);
    const items = useMemo(() => {
        const startIndex = (page - 1) * PAGE_SIZE;
        return sortedNotices.slice(startIndex, startIndex + PAGE_SIZE);
    }, [sortedNotices, page]);

    const go = (newPage: number) => {
        setPage(newPage);
    };

    // 카테고리 또는 정렬 변경 시 페이지 리셋
    useEffect(() => {
        setPage(1);
    }, [selectedCategory, sortOrder]);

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

            {/* MARK: - 빈 상태 (visibleNotices 기준으로 변경) */}
            {!isLoading && !error && visibleNotices.length === 0 && (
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
                            등록된 공지사항이 없습니다
                        </h3>
                        <p className="text-text-description text-14 md:text-16 text-center">
                            현재 등록된 공지사항이 없습니다.
                        </p>
                    </div>

                    {/* 빈 상태에서도 글 작성 버튼 표시 */}
                    {isAdmin && (
                        <footer className='flex justify-center relative'>
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/news/notice')}>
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



            {/* MARK: - 공지사항 목록 카드 */}
            {!isLoading && !error && visibleNotices.length > 0 && (
			<>
				{/* 필터 및 정렬 드롭다운 */}
				<div className='flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between'>
					<div className='flex flex-col gap-3 sm:flex-row'>
						{/* 카테고리 필터 */}
						<div className='w-full sm:w-[180px]'>
							<Dropdown
								options={CATEGORY_OPTIONS}
								value={selectedCategory}
								onChange={(value) => {
                                        console.log('카테고리 변경:', value);
                                        setSelectedCategory(value);
                                    }}
                                    placeholder="카테고리 선택"
                                />
                            </div>
					</div>

					{/* 정렬 드롭다운 */}
					<div className='w-full sm:w-[140px]'>
						<Dropdown
							options={SORT_OPTIONS}
							value={sortOrder}
							onChange={(value) => {
								console.log('정렬 변경:', value);
                                    setSortOrder(value);
                                }}
                            />
                        </div>
                    </div>

                    {/* MARK: - 필터링 결과 없음 */}
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 md:py-28">
                            <div className="w-24 h-24 md:w-32 md:h-32 mb-6 text-[#DDDDDD]">
                                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                                    <path
                                        fill="currentColor"
                                        d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-text-default text-18 md:text-20 text-semibold mb-2">
                                해당 카테고리에 공지사항이 없습니다
                            </h3>
                            <p className="text-text-description text-14 md:text-16 text-center">
                                선택한 카테고리에 등록된 공지사항이 없습니다.
                            </p>
                        </div>
					) : (
						<div className='grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-[49px]'>
                        {items.map((notice) => (
                            <div
                                key={notice.id}
                                className='w-full aspect-[312/159] rounded-[10px] px-[15px] py-[13px] bg-white border border-[#DDDDDD] flex flex-col justify-between relative'
                            >
                                {/* 카테고리 뱃지 + 게시일 */}
                                <div className='flex justify-between items-start'>
                                    <div className='flex gap-2 items-center'>
                                        {/* 카테고리별 색상 적용 */}
                                        <div className={`rounded-[4px] px-[10px] py-[5px] text-[12px] font-semibold ${getCategoryColor(notice.category).bg} ${getCategoryColor(notice.category).text}`}>
                                            {getCategoryLabel(notice.category)}
                                        </div>
                                        {/* 상태 뱃지 - 카테고리 옆에 배치 */}
                                        {notice.publishStatus === 'draft' && (
                                            <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-orange-500 text-white">
                                                임시저장
                                            </span>
                                        )}
                                        {notice.publishStatus === 'private' && (
                                            <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-gray-500 text-white">
                                                비공개
                                            </span>
                                        )}
                                        {/* 기간 만료 뱃지 - 인증된 사용자에게만 표시 */}
                                        {userId && isExpired(notice) && (
                                            <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-red-500 text-white">
                                                기간 만료
                                            </span>
                                        )}
                                    </div>
                                    <p className='font-[400] text-[#02545E] text-[14px]'>
                                        {new Date(notice.publishedAt || notice.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '.').replace(/\.$/, '')}
                                    </p>
                                </div>

                                {/* 타이틀 + 디바이더 */}
                                <div>
                                    <h1 className='text-[16px] font-semibold text-[#111827] line-clamp-1'>{notice.title}</h1>
                                    <div className="bg-gradient-to-r from-[#039CB9] to-[#039CB900] h-[3px] mt-1.5"/>
                                </div>

                                {/* 내용 (2줄 이내) */}
                                <p className='line-clamp-2 text-[#414141] font-[300] text-[11px]'>
                                    {notice.content?.replace(/<[^>]*>/g, '') || '내용 없음'}
                                </p>

                                {/* 조회수 + 자세히 보기 */}
                                <div className='flex items-center justify-between'>
                                    <div className='flex items-center gap-[2px]'>
                                        <div className='aspect-[14/12] max-w-[14px]'>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-full" viewBox="0 0 14 12" fill="none">
                                                <g clipPath="url(#clip0_722_2486)">
                                                    <path d="M6.75039 0.75C4.85664 0.75 3.34023 1.6125 2.23633 2.63906C1.13945 3.65625 0.405859 4.875 0.0589844 5.71172C-0.0183594 5.89687 -0.0183594 6.10312 0.0589844 6.28828C0.405859 7.125 1.13945 8.34375 2.23633 9.36094C3.34023 10.3875 4.85664 11.25 6.75039 11.25C8.64414 11.25 10.1605 10.3875 11.2645 9.36094C12.3613 8.34141 13.0949 7.125 13.4441 6.28828C13.5215 6.10312 13.5215 5.89687 13.4441 5.71172C13.0949 4.875 12.3613 3.65625 11.2645 2.63906C10.1605 1.6125 8.64414 0.75 6.75039 0.75ZM3.37539 6C3.37539 5.10489 3.73097 4.24645 4.36391 3.61351C4.99684 2.98058 5.85529 2.625 6.75039 2.625C7.6455 2.625 8.50394 2.98058 9.13688 3.61351C9.76981 4.24645 10.1254 5.10489 10.1254 6C10.1254 6.89511 9.76981 7.75355 9.13688 8.38649C8.50394 9.01942 7.6455 9.375 6.75039 9.375C5.85529 9.375 4.99684 9.01942 4.36391 8.38649C3.73097 7.75355 3.37539 6.89511 3.37539 6ZM6.75039 4.5C6.75039 5.32734 6.07773 6 5.25039 6C5.08398 6 4.92461 5.97187 4.77461 5.92266C4.6457 5.88047 4.4957 5.96016 4.50039 6.09609C4.50742 6.25781 4.53086 6.41953 4.57539 6.58125C4.89648 7.78125 6.13164 8.49375 7.33164 8.17266C8.53164 7.85156 9.24414 6.61641 8.92305 5.41641C8.66289 4.44375 7.80273 3.78984 6.84648 3.75C6.71055 3.74531 6.63086 3.89297 6.67305 4.02422C6.72227 4.17422 6.75039 4.33359 6.75039 4.5Z" fill="#9CA3AF"/>
                                                </g>
                                                <defs>
                                                    <clipPath id="clip0_722_2486">
                                                        <path d="M0 0H13.5V12H0V0Z" fill="white"/>
                                                    </clipPath>
                                                </defs>
                                            </svg>
                                        </div>
                                        <p className='text-[#9CA3AF] font-[300] text-[12px]'>{notice.viewCount || 0}</p>
                                    </div>

                                    <button
                                        className='text-[#8ECED8] text-[11px] font-[300] hover:text-[#039CB9] transition-colors cursor-pointer'
                                        onClick={() => router.push(`/news/notice/${notice.id}`)}
                                    >
                                        자세히보기
                                    </button>
                                </div>
                            </div>
                        ))}
                        </div>
                    )}

                    {/* 페이지네이션 */}
                    {totalPages > 0 && (
                        <div className="flex justify-center mt-8">
                            <Pagination page={page} totalPages={totalPages} onChange={go} />
                        </div>
                    )}

                    {/* 글 작성 버튼 */}
                    {isAdmin && (
                        <footer className='flex justify-center relative mt-8'>
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/news/notice')}>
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
        </>
    );
};
