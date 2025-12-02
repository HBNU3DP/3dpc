'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Pagination } from "@/shared/ui/pagination";
import { Dropdown } from "@/shared/ui/dropdown";
import { GridSkeleton } from "@/shared/ui/skeleton";
import Image from 'next/image';
import Button from '@/shared/ui/button';
import type { Activity } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

// MARK: - 페이지 컨텐츠 수
const PAGE_SIZE = 6;

// MARK: - 정렬 옵션
const SORT_OPTIONS = [
    { value: 'latest', label: '최신순' },
    { value: 'oldest', label: '오래된순' }
];

export function ActivityCards() {
    const router = useRouter();
    const [page, setPage] = useState<number>(1);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<string>('latest'); // 정렬 순서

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

    // 활동 목록 가져오기
    const fetchActivities = async () => {
        setIsLoading(true);
        setError(null);

        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch('/api/activities?status=published', { cache: 'no-store' });

            if (!response.ok) {
                throw new Error('Failed to fetch activities');
            }

            const result = await response.json();
            const list = Array.isArray(result.data)
                ? result.data
                : Array.isArray(result.items)
                    ? result.items
                    : Array.isArray(result?.data?.items)
                        ? result.data.items
                        : null;

            if (list) {
                setActivities(list);
            } else {
                setActivities([]);
            }
        } catch (err) {
            console.error('Error fetching activities:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
            setActivities([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    // 권한에 따른 활동 필터링
    const visibleActivities = useMemo(() => {
        return activities.filter((activity) => {
            if (activity.publishStatus === 'draft') {
                return isAdmin;
            }

            if (activity.publishStatus === 'private') {
                return false;
            }

            return true;
        });
    }, [activities, isAdmin, userId]);

    // 정렬 적용
    const sortedActivities = useMemo(() => {
        const sorted = [...visibleActivities];
        if (sortOrder === 'latest') {
            // 최신순: 최근 날짜가 먼저
            sorted.sort((a, b) => {
                const dateA = new Date(a.activityDate || a.createdAt).getTime();
                const dateB = new Date(b.activityDate || b.createdAt).getTime();
                return dateB - dateA;
            });
        } else if (sortOrder === 'oldest') {
            // 오래된순: 오래된 날짜가 먼저
            sorted.sort((a, b) => {
                const dateA = new Date(a.activityDate || a.createdAt).getTime();
                const dateB = new Date(b.activityDate || b.createdAt).getTime();
                return dateA - dateB;
            });
        }
        return sorted;
    }, [visibleActivities, sortOrder]);

    // MARK: - 페이지네이션 계산 (정렬된 데이터 기준)
    const totalPages = Math.ceil(sortedActivities.length / PAGE_SIZE);
    const items = useMemo(() => {
        const startIndex = (page - 1) * PAGE_SIZE;
        return sortedActivities.slice(startIndex, startIndex + PAGE_SIZE);
    }, [sortedActivities, page]);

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
            const response = await fetch(`/api/activity/${id}`, {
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
            fetchActivities();
        } catch (err) {
            console.error('Delete error:', err);
            alert(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다');
        }
    };

    // 수정 페이지로 이동
    const handleEdit = (id: string) => {
        router.push(`/news/activity/${id}`);
    };

    // 수정/삭제 권한 확인 (Activity는 authorId가 없으므로 관리자만)
    const canEdit = () => {
        return isAdmin;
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
            {!isLoading && !error && activities.length === 0 && (
                <>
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
                            등록된 활동이 없습니다
                        </h3>
                        <p className="text-text-description text-14 md:text-16 text-center">
                            현재 등록된 활동이 없습니다. 관리자에게 문의하세요.
                        </p>
                    </div>

                    {isAdmin && (
                        <footer className='flex justify-center relative'>
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/news/activity')}>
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

            {/* MARK: - 전체 컨테이너 */}
            {!isLoading && !error && visibleActivities.length > 0 && (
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
                        {/* MARK: - 컨텐츠 영역 */}
                        <div className='grid grid-cols-1 sm:grid-cols-3 gap-7'>
                            {items.map((item) => {
                                const imageUrl = typeof item.mainImageUrl === 'string' ? item.mainImageUrl.trim() : '';
                                const fallbackImage = '/instance/image-01.png';
                                const contentPreview = item.content?.trim()
                                    ? item.content
                                    : '등록된 활동 내용이 없습니다.';

                                return (
                                    <div
                                        key={item.id}
                                        className='overflow-hidden card w-full h-auto cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1'
                                        onClick={() => router.push(`/news/activity/detail/${item.id}`)}
                                    >
                                        {/* MARK: - 썸네일 이미지 */}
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

                                        {/* MARK: - 텍스트 */}
                                        <div>
                                            <h3 className='mb-3 text-[16px] font-semibold text-[#1F2937]'>{item.title}</h3>
                                            <div className='text-[#414141] text-[11px] text-light mb-4 space-y-2'>
                                                <p className='whitespace-pre-line line-clamp-3'>{contentPreview}</p>
                                                <p className='block text-[#6B7280]'>
                                                    {item.activityDate}
                                                    {item.location ? ` · ${item.location}` : ''}
                                                    {item.author ? ` · ${item.author}` : ''}
                                                </p>
                                            </div>

                                            {/* 자세히 보기 + 관리자 버튼 */}
                                            <div className="flex items-center justify-between">
                                                <button
                                                    className='text-[#8ECED8] text-[11px] font-[300] hover:text-[#039CB9] transition-colors'
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        router.push(`/news/activity/detail/${item.id}`);
                                                    }}
                                                >
                                                    자세히보기
                                                </button>

                                                {/* 관리자 버튼 */}
                                                {canEdit() && (
                                                    <div className="flex gap-2">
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
                                    </div>
                                );
                            })}
                        </div>

                        {/* MARK: - 페이지네이션 + 생성 버튼*/}
                        <footer className='flex justify-center relative'>
                            <Pagination
                                page={page}
                                totalPages={totalPages}
                                onChange={go}
                            />

                            {isAdmin &&
                                <Button status='create' className='absolute right-0' onClick={() => router.push('/news/activity')}>
                                    <div className='vector-icon'>
                                        <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 24 24" fill="none">
                                            <path d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z" stroke="white" strokeWidth="1.25" strokeLinecap="round"/>
                                        </svg>
                                    </div>
                                    <p>글 작성</p>
                                </Button>
                            }
                        </footer>
                    </div>
            </>
            )}
        </>
    );
};
