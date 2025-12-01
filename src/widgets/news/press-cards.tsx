'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Pagination } from "@/shared/ui/pagination";
import Button from '@/shared/ui/button';
import type { Press } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

// MARK: - 페이지 컨텐츠 수
const PAGE_SIZE = 10;

export function PressCards() {
    const router = useRouter();
    const [page, setPage] = useState<number>(1);
    const [pressList, setPressList] = useState<Press[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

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

    // 언론보도 목록 가져오기
    const fetchPress = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/press');

            if (!response.ok) {
                throw new Error('Failed to fetch press');
            }

            const result = await response.json();
            setPressList(result.data || []);
        } catch (err) {
            console.error('Error fetching press:', err);
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPress();
    }, []);

    // 권한에 따른 언론보도 필터링
    const visiblePress = useMemo(() => {
        return pressList.filter(press => {
            // 임시저장 - 작성자 본인만
            if (press.publishStatus === 'draft') {
                return press.authorId === userId;
            }

            // 비공개 - 관리자만
            if (press.publishStatus === 'private') {
                return isAdmin;
            }

            // 공개 - 모두
            return true;
        });
    }, [pressList, isAdmin, userId]);

    // MARK: - 페이지네이션 계산
    const totalPages = Math.ceil(visiblePress.length / PAGE_SIZE);
    const items = useMemo(() => {
        const startIndex = (page - 1) * PAGE_SIZE;
        return visiblePress.slice(startIndex, startIndex + PAGE_SIZE);
    }, [visiblePress, page]);

    const go = (newPage: number) => {
        setPage(newPage);
    };

    // === JSX ===
    return (
        <>
            {/* MARK: - 로딩 상태 */}
            {isLoading && (
                <div className='grid grid-cols-2 gap-[32.5px]'>
                    {[...Array(6)].map((_, index) => (
                        <div key={index} className='flex border border-[#E5E7EB] px-4 py-3 rounded-[12.5px] gap-4 animate-pulse'>
                            {/* 이미지 스켈레톤 */}
                            <div className='w-[150px] h-[150px] bg-gray-200 rounded-[10px]' />

                            {/* 내용 스켈레톤 */}
                            <div className='flex flex-col flex-1 justify-between'>
                                <div>
                                    <div className='flex gap-2 items-center mb-2'>
                                        <div className='w-16 h-6 bg-gray-200 rounded-[2.5px]' />
                                        <div className='w-20 h-4 bg-gray-200 rounded' />
                                    </div>
                                    <div className='w-full h-5 bg-gray-200 rounded mb-2' />
                                    <div className='w-3/4 h-5 bg-gray-200 rounded' />
                                </div>
                                <div className='w-1/2 h-4 bg-gray-200 rounded' />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* MARK: - 에러 상태 */}
            {!isLoading && error && (
                <div className="flex items-center justify-center py-20">
                    <div className="text-red-500 text-16">오류가 발생했습니다: {error}</div>
                </div>
            )}

            {/* MARK: - 빈 상태 */}
            {!isLoading && !error && pressList.length === 0 && (
                <>
                    <div className="flex flex-col items-center justify-center py-20 md:py-28 lg:py-32">
                        {/* 아이콘 */}
                        <div className="w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 mb-6 text-[#DDDDDD]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                                <path
                                    fill="currentColor"
                                    d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
                                />
                            </svg>
                        </div>

                        <h3 className="text-text-default text-18 md:text-20 lg:text-24 text-semibold mb-2">
                            등록된 언론보도가 없습니다
                        </h3>
                        <p className="text-text-description text-14 md:text-16 text-center">
                            현재 등록된 언론보도가 없습니다. 관리자에게 문의하세요.
                        </p>
                    </div>

                    {/* 빈 상태에서도 글 작성 버튼 표시 */}
                    {isAdmin && (
                        <footer className='flex justify-center relative'>
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/news/press')}>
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



            {/* MARK: - 언론보도 목록 */}
            {!isLoading && !error && visiblePress.length > 0 && (
                <>
                    <div className='grid grid-cols-2 gap-[32.5px]'>
                        {items.map((press) => (
                            <div
                                key={press.id}
                                className='flex border border-[#1A7AA4] px-4 py-3 rounded-[12.5px] gap-4 relative'
                            >
                                {/* 상태 뱃지 + 삭제 버튼 */}
                                <div className="absolute top-2 right-2 flex flex-col gap-2 items-end">
                                    <div className="flex gap-2">
                                        {press.publishStatus === 'draft' && (
                                            <span className="inline-block px-2 py-1 rounded text-[12.5px] font-semibold bg-orange-500 text-white">
                                                임시저장
                                            </span>
                                        )}
                                        {press.publishStatus === 'private' && (
                                            <span className="inline-block px-2 py-1 rounded text-[12.5px] font-semibold bg-gray-500 text-white">
                                                비공개
                                            </span>
                                        )}
                                    </div>
                                    {/* 삭제 버튼 */}
                                    {isAdmin && (
                                        <button
                                            onClick={async (e) => {
                                                e.stopPropagation();
                                                if (!confirm('정말 삭제하시겠습니까?')) return;

                                                try {
                                                    const token = localStorage.getItem('token');
                                                    if (!token) {
                                                        alert('로그인이 필요합니다');
                                                        return;
                                                    }

                                                    const response = await fetch(`/api/press/${press.id}`, {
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
                                                    fetchPress(); // 목록 새로고침
                                                } catch (err) {
                                                    alert(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다');
                                                }
                                            }}
                                            className="aspect-square w-[30px] hover:opacity-70 transition-opacity"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 24 24">
                                                <path fill="none" stroke="#979797" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 6L6 18M6 6l12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>

                                {/* 이미지 */}
                                <div className='w-[150px] h-[125px] flex-shrink-0 rounded overflow-hidden bg-gray-100'>
                                    {press.imageUrl ? (
                                        <img
                                            src={press.imageUrl}
                                            alt={press.title}
                                            className='w-full h-full object-cover'
                                        />
                                    ) : (
                                        <div className='w-full h-full flex items-center justify-center bg-gray-200'>
                                            <svg xmlns="http://www.w3.org/2000/svg" className='w-12 h-12 text-gray-400' viewBox="0 0 24 24" fill="none">
                                                <path d="M21 19V5C21 3.89543 20.1046 3 19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                <path d="M3 16L8 11L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                <path d="M13 11L16 8L21 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                                            </svg>
                                        </div>
                                    )}
                                </div>

                                {/* 내용 */}
                                <div className='flex flex-col flex-1 justify-between'>
                                    <div>
                                        <div className='flex gap-2 items-center mb-2'>
                                            <span className='inline-block px-3 py-1 rounded-[2.5px] text-[15px] font-semibold bg-[#1A7AA4] text-white'>
                                                {press.mediaName || '언론사'}
                                            </span>
                                            <p className='text-[#6B7280] font-[400] text-[15px]'>
                                                {new Date(press.publishDate).toLocaleDateString('ko-KR')}
                                            </p>
                                        </div>

                                        <h1 className='text-[#1A7AA4] font-[700] text-[20px] mb-1 line-clamp-2'>{press.title}</h1>
                                    </div>

                                    {press.sourceUrl ? (
                                        <a
                                            href={press.sourceUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className='text-[#4B5563] font-[400] text-[17.5px] hover:underline truncate'
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            원문 보기 →
                                        </a>
                                    ) : (
                                        <p className='text-[#9CA3AF] font-[400] text-[17.5px]'>원문 링크 없음</p>
                                    )}
                                </div>
                            </div>
                        ))}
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
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/news/press')}>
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