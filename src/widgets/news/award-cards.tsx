'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Pagination } from "@/shared/ui/pagination";
import { Dropdown } from "@/shared/ui/dropdown";
import { GridSkeleton } from "@/shared/ui/skeleton";
import Image from 'next/image';
import Button from '@/shared/ui/button';
import type { Award } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

// MARK: - 페이지 컨텐츠 수
const PAGE_SIZE = 6;

// MARK: - 정렬 옵션
const SORT_OPTIONS = [
    { value: 'latest', label: '최신순' },
    { value: 'oldest', label: '오래된순' }
];

export function AwardCards() {
    const router = useRouter();
    const [page, setPage] = useState<number>(1);
    const [awards, setAwards] = useState<Award[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<string>('latest');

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

    // 수상 내역 목록 가져오기
    const fetchAwards = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token
                ? { 'Authorization': `Bearer ${token}` }
                : {};

            const response = await fetch('/api/award', {
                cache: 'no-store',
                headers
            });

            if (!response.ok) {
                throw new Error('Failed to fetch awards');
            }

            const result = await response.json();
            const list = Array.isArray(result.data) ? result.data : [];
            setAwards(list);
        } catch (err) {
            console.error('Error fetching awards:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
            setAwards([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAwards();
    }, []);

    // 정렬 적용
    const sortedAwards = useMemo(() => {
        const sorted = [...awards];
        if (sortOrder === 'latest') {
            sorted.sort((a, b) => {
                const dateA = new Date(a.awardDate || a.createdAt).getTime();
                const dateB = new Date(b.awardDate || b.createdAt).getTime();
                return dateB - dateA;
            });
        } else if (sortOrder === 'oldest') {
            sorted.sort((a, b) => {
                const dateA = new Date(a.awardDate || a.createdAt).getTime();
                const dateB = new Date(b.awardDate || b.createdAt).getTime();
                return dateA - dateB;
            });
        }
        return sorted;
    }, [awards, sortOrder]);

    // 페이지네이션 계산
    const totalPages = Math.ceil(sortedAwards.length / PAGE_SIZE);
    const items = useMemo(() => {
        const startIndex = (page - 1) * PAGE_SIZE;
        return sortedAwards.slice(startIndex, startIndex + PAGE_SIZE);
    }, [sortedAwards, page]);

    const go = (newPage: number) => {
        setPage(newPage);
    };

    // 정렬 변경 시 페이지 리셋
    useEffect(() => {
        setPage(1);
    }, [sortOrder]);

    // 삭제 핸들러
    const handleDelete = async (id: string) => {
        if (!confirm('정말 삭제하시겠습니까?')) return;

        const token = localStorage.getItem('token');
        if (!token) {
            alert('로그인이 필요합니다');
            return;
        }

        try {
            const response = await fetch(`/api/award/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '삭제 실패');
            }

            alert('삭제되었습니다');
            fetchAwards();
        } catch (err) {
            console.error('Delete error:', err);
            alert(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다');
        }
    };

    // 수정 페이지로 이동
    const handleEdit = (id: string) => {
        router.push(`/news/award/${id}`);
    };

    // === JSX ===
    return (
        <>
            {/* MARK: - 로딩 상태 */}
            {isLoading && (
                <GridSkeleton count={6} type="activity" />
            )}

            {/* MARK: - 에러 상태 */}
            {!isLoading && error && (
                <div className="flex items-center justify-center py-20">
                    <div className="text-red-500 text-16">오류가 발생했습니다: {error}</div>
                </div>
            )}

            {/* MARK: - 빈 상태 */}
            {!isLoading && !error && awards.length === 0 && (
                <>
                    <div className="flex flex-col items-center justify-center py-20 md:py-28">
                        <div className="w-24 h-24 md:w-32 md:h-32 mb-6 text-[#DDDDDD]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                                <path
                                    fill="currentColor"
                                    d="M256 0c36.8 0 68.8 20.7 84.9 51.1C373.8 41 411 49 437 75s34 63.3 23.9 96.1C491.3 187.2 512 219.2 512 256s-20.7 68.8-51.1 84.9C471 373.8 463 411 437 437s-63.3 34-96.1 23.9C324.8 491.3 292.8 512 256 512s-68.8-20.7-84.9-51.1C138.2 471 101 463 75 437s-34-63.3-23.9-96.1C20.7 324.8 0 292.8 0 256s20.7-68.8 51.1-84.9C41 138.2 49 101 75 75s63.3-34 96.1-23.9C187.2 20.7 219.2 0 256 0z"
                                />
                            </svg>
                        </div>

                        <h3 className="text-text-default text-18 md:text-20 text-semibold mb-2">
                            등록된 수상 내역이 없습니다
                        </h3>
                        <p className="text-text-description text-14 md:text-16 text-center">
                            현재 등록된 수상 내역이 없습니다.
                        </p>
                    </div>

                    {isAdmin && (
                        <footer className='flex justify-center relative'>
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/news/award')}>
                                <div className='vector-icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 24 24" fill="none">
                                        <path d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z" stroke="white" strokeWidth="1.25" strokeLinecap="round"/>
                                    </svg>
                                </div>
                                <p>수상 등록</p>
                            </Button>
                        </footer>
                    )}
                </>
            )}

            {/* MARK: - 수상 내역 목록 */}
            {!isLoading && !error && awards.length > 0 && (
                <>
                    {/* 정렬 드롭다운 */}
                    <div className='flex justify-start mb-6'>
                        <div className='w-[140px]'>
                            <Dropdown
                                options={SORT_OPTIONS}
                                value={sortOrder}
                                onChange={setSortOrder}
                            />
                        </div>
                    </div>

                    <div className='w-full flex flex-col gap-20'>
                        {/* 컨텐츠 영역 */}
                        <div className='grid grid-cols-1 sm:grid-cols-3 gap-7'>
                            {items.map((item) => {
                                const imageUrl = item.imageUrl?.trim() || '';
                                const fallbackImage = '/instance/image-01.png';

                                return (
                                    <div
                                        key={item.id}
                                        className='overflow-hidden card w-full h-auto cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1'
                                    >
                                        {/* 썸네일 이미지 */}
                                        <div className='relative aspect-[349/169] mb-4 overflow-hidden rounded'>
                                            <Image
                                                src={imageUrl || fallbackImage}
                                                alt={item.title}
                                                fill
                                                className='object-cover'
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                priority={false}
                                                unoptimized={imageUrl ? imageUrl.includes('s3.amazonaws.com') : false}
                                            />

                                            {/* 상태 뱃지 */}
                                            <div className="absolute top-2 right-2 flex flex-col gap-2">
                                                {item.publishStatus === 'draft' && (
                                                    <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-orange-500 text-white">
                                                        임시저장
                                                    </span>
                                                )}
                                                {item.publishStatus === 'private' && (
                                                    <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-gray-500 text-white">
                                                        비공개
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* 텍스트 */}
                                        <div>
                                            <h3 className='mb-2 text-[16px] font-semibold text-[#1F2937]'>{item.title}</h3>
                                            <div className='text-[#414141] text-[12px] text-light mb-4 space-y-1'>
                                                <p className='text-[#6B7280]'>
                                                    {item.awardDate}
                                                    {item.organization ? ` · ${item.organization}` : ''}
                                                </p>
                                                <p className='text-[#374151]'>수상자: {item.recipient}</p>
                                            </div>

                                            {/* 관리자 버튼 */}
                                            {isAdmin && (
                                                <div className="flex gap-2 justify-end">
                                                    <Button
                                                        status="create"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleEdit(item.id);
                                                        }}
                                                        className="px-3 py-1.5 text-[11px] items-center justify-center"
                                                    >
                                                        수정
                                                    </Button>
                                                    <Button
                                                        status="cancle"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDelete(item.id);
                                                        }}
                                                        className="px-3 py-1.5 text-[11px] items-center justify-center"
                                                    >
                                                        삭제
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* 페이지네이션 + 생성 버튼 */}
                        <footer className='flex justify-center relative'>
                            <Pagination
                                page={page}
                                totalPages={totalPages}
                                onChange={go}
                            />

                            {isAdmin &&
                                <Button status='create' className='absolute right-0' onClick={() => router.push('/news/award')}>
                                    <div className='vector-icon'>
                                        <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 24 24" fill="none">
                                            <path d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z" stroke="white" strokeWidth="1.25" strokeLinecap="round"/>
                                        </svg>
                                    </div>
                                    <p>수상 등록</p>
                                </Button>
                            }
                        </footer>
                    </div>
                </>
            )}
        </>
    );
}
