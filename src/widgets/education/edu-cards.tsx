'use client';

import Image from 'next/image';
import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Education } from '@/types';
import { Pagination } from '@/shared/ui/pagination';
import { GridSkeleton } from '@/shared/ui/skeleton';
import Button from '@/shared/ui/button';
import { decodeToken } from '@/shared/lib/auth-utils';

// MARK: - 페이지 컨텐츠 수
const PAGE_SIZE = 6;

export function EduCards() {
    const router = useRouter();
    const [educations, setEducations] = useState<Education[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState<number>(1);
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

    // 교육 목록 조회
    const fetchEducations = async () => {
        try {
            setIsLoading(true);
            setError(null);

            // 토큰이 있으면 Authorization 헤더에 포함 (권한별 필터링을 위해)
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token
                ? { 'Authorization': `Bearer ${token}` }
                : {};

            const response = await fetch('/api/education', { headers });

            if (!response.ok) {
                throw new Error('Failed to fetch educations');
            }

            const result = await response.json();
            setEducations(result.data || []);
        } catch (err) {
            console.error('Fetch educations error:', err);
            setError(err instanceof Error ? err.message : 'Failed to load educations');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchEducations();
    }, []);

    // 수정 핸들러
    const handleEdit = (id: string) => {
        router.push(`/education/edit/${id}`);
    };

    // 삭제 핸들러
    const handleDelete = async (id: string) => {
        if (!confirm('정말 삭제하시겠습니까?')) return;

        const token = localStorage.getItem('token');
        if (!token) {
            alert('로그인이 필요합니다');
            return;
        }

        try {
            const response = await fetch(`/api/education/${id}`, {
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
            fetchEducations();
        } catch (err) {
            console.error('Delete error:', err);
            alert(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다');
        }
    };

    // 예약 게시글 확인 함수
    const isScheduled = (education: Education) => {
        if (!education.publishDate) return false;
        const publishDate = new Date(education.publishDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return publishDate > today;
    };

    // 게시글 필터링
    const visibleEducations = useMemo(() => {
        return educations.filter(education => {
            // 예약 게시글인 경우 - 작성자만 볼 수 있음
            if (isScheduled(education)) {
                return education.authorId === userId;
            }

            // 임시저장 게시글 - 작성자만 볼 수 있음
            if (education.publishStatus === 'draft') {
                return education.authorId === userId;
            }

            // 비공개 게시글 - 관리자(로그인한 사용자)만 볼 수 있음
            if (education.publishStatus === 'private') {
                return isAdmin; // 로그인한 사용자만 볼 수 있음
            }

            // 공개 게시글 - 모두 볼 수 있음
            return true;
        });
    }, [educations, userId, isAdmin]);

    // 페이지네이션 계산
    const totalPages = Math.ceil(visibleEducations.length / PAGE_SIZE);
    const items = useMemo(() => {
        const startIndex = (page - 1) * PAGE_SIZE;
        return visibleEducations.slice(startIndex, startIndex + PAGE_SIZE);
    }, [visibleEducations, page]);
    // === JSX ===
    return (
        <div className='w-full flex flex-col gap-20'>
            {/* MARK: - 로딩 상태 */}
            {isLoading && (
                <GridSkeleton count={6} type="activity" />
            )}

            {/* MARK: - 에러 상태 */}
            {!isLoading && error && (
                <div className="flex items-center justify-center py-20">
                    <div className="text-red-500 text-16">{error}</div>
                </div>
            )}

            {/* MARK: - 빈 상태  */}
            {!isLoading && !error && educations.length === 0 && (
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

                        {/* 메시지 */}
                        <h3 className="text-text-default text-18 md:text-20 text-semibold mb-2">
                            등록된 교육이 없습니다
                        </h3>
                        <p className="text-text-description text-14 md:text-16 text-center">
                            현재 등록된 교육이 없습니다. 관리자에게 문의하세요.
                        </p>
                    </div>

                    {/* 빈 상태에서도 글 작성 버튼 표시 */}
                    {isAdmin && (
                        <footer className='flex justify-center relative'>
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/education/register')}>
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

            {/* MARK: - 필터링된 결과 없음 (공개 게시물이 없음) */}
            {!isLoading && !error && educations.length > 0 && visibleEducations.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 md:py-28">
                    {/* 얼굴 아이콘 */}
                    <div className="w-24 h-24 md:w-32 md:h-32 mb-6 text-[#DDDDDD]">
                        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                            <path
                                fill="currentColor"
                                d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM164.1 325.5C182 346.2 212.6 368 256 368s74-21.8 91.9-42.5c5.8-6.7 15.9-7.4 22.6-1.6s7.4 15.9 1.6 22.6C349.8 372.1 311.1 400 256 400s-93.8-27.9-116.1-53.5c-5.8-6.7-5.1-16.8 1.6-22.6s16.8-5.1 22.6 1.6zM144.4 208a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm192-32a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"
                            />
                        </svg>
                    </div>

                    {/* 메시지 */}
                    <h3 className="text-text-default text-18 md:text-20 text-semibold mb-2">
                        공개된 교육이 없습니다
                    </h3>
                    <p className="text-text-description text-14 md:text-16 text-center">
                        현재 공개된 교육이 없습니다.
                    </p>
                </div>
            )}

            {/* MARK: - 교육 목록 */}
            {!isLoading && !error && educations.length > 0 && (
                <>
                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-7'>
                        {items.map((education) => (
                            <div key={education.id} className='overflow-hidden card w-full h-auto'>
                                {/* 이미지 */}
                                <div className='aspect-[349/169] relative mb-4 bg-gray-100'>
                                    {education.imageUrl ? (
                                        <Image
                                            src={education.imageUrl}
                                            alt={education.title}
                                            fill
                                            className='rounded object-cover'
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-text-description">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                <path d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                                            </svg>
                                        </div>
                                    )}

                                    {/* 상태 뱃지 */}
                                    <div className="absolute top-2 right-2 flex flex-col gap-2">
                                        {/* 예약 게시 뱃지 */}
                                        {isScheduled(education) && (
                                            <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-blue-500 text-white">
                                                예약 게시 ({education.publishDate})
                                            </span>
                                        )}

                                        {/* 임시저장 뱃지 */}
                                        {education.publishStatus === 'draft' && (
                                            <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-orange-500 text-white">
                                                임시저장
                                            </span>
                                        )}

                                        {/* 비공개 뱃지 */}
                                        {education.publishStatus === 'private' && !isScheduled(education) && (
                                            <span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-gray-500 text-white">
                                                비공개
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* 텍스트 */}
                                <h3 className='mb-4 text-16 font-semibold text-text-default line-clamp-2'>
                                    {education.title}
                                </h3>
                                <div className='text-[#414141] text-[11px] text-light mb-4'>
                                    <span className='block'>{education.courseName}</span>
                                    <span className='block'>{education.startDate} ~ {education.endDate}</span>
                                    <span className='block'>수료 인원: {education.completionCount}명</span>
                                </div>

                                {/* 관리자 버튼 */}
                                {isAdmin && (
                                    <div className="flex gap-2 mt-4">
                                        <Button
                                            status="create"
                                            onClick={() => handleEdit(education.id)}
                                            className="flex-1 px-4 py-2 text-[12px] items-center justify-center"
                                        >
                                            수정
                                        </Button>
                                        <Button
                                            status="cancle"
                                            onClick={() => handleDelete(education.id)}
                                            className="flex-1 px-4 py-2 text-[12px] items-center justify-center"
                                        >
                                            삭제
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* MARK: - 페이지 버튼 + 글쓰기 버튼*/}
                    <footer className='flex justify-center relative'>
                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            onChange={setPage}
                        />

                        {isAdmin && (
                            <Button status="create" className='absolute right-0' onClick={() => router.push('/education/register')}>
                                <div className='vector-icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 24 24" fill="none">
                                        <path d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z" stroke="white" strokeWidth="1.25" strokeLinecap="round"/>
                                    </svg>
                                </div>
                                <p>글 작성</p>
                            </Button>
                        )}
                    </footer>
                </>
            )}
        </div>
    );
}
