'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from '@/widgets/hero-background';
import Button from '@/shared/ui/button';
import type { Notice } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';
import { getCategoryLabel, getCategoryColor } from '@/shared/lib/category-mapper';

export default function NoticeDetailPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [notice, setNotice] = useState<Notice | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);

    // 관리자 권한 확인
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decoded = decodeToken(token);
            if (decoded) {
                setIsAdmin(decoded.role === 'admin');
            }
        }
    }, []);

    // 공지사항 데이터 가져오기
    useEffect(() => {
        const fetchNotice = async () => {
            try {
                setIsLoading(true);
                const response = await fetch(`/api/notices/${id}`);

                if (!response.ok) {
                    throw new Error('Failed to fetch notice');
                }

                const result = await response.json();
                setNotice(result.data);
            } catch (err) {
                console.error('Error fetching notice:', err);
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchNotice();
        }
    }, [id]);

    // 삭제 핸들러
    const handleDelete = async () => {
        if (!confirm('정말 삭제하시겠습니까?')) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('로그인이 필요합니다');
                return;
            }

            const response = await fetch(`/api/notices/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete notice');
            }

            alert('삭제되었습니다');
            router.push('/news');
        } catch (err) {
            console.error('Delete error:', err);
            alert('삭제 중 오류가 발생했습니다');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-pulse">
                    <div className="h-10 w-3/4 bg-gray-200 rounded mb-6"></div>
                    <div className="h-6 w-1/2 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    if (error || !notice) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-red-500 text-16">공지사항을 찾을 수 없습니다</div>
            </div>
        );
    }

    return (
        <>
            <header>
                <HeroBackground 
                    title="공지사항"
                    description="사업단의 중요한 소식과 공지사항을 확인하세요"
                />
            </header>

            <main className="max-w-4xl mx-auto mt-14 mb-20 px-4">
                {/* 카테고리 + 상태 뱃지 */}
                <div className="flex gap-2 mb-6">
                    {/* 카테고리별 색상 적용 */}
                    <span className={`inline-block px-4 py-2 rounded-[5px] text-[17.5px] font-semibold ${getCategoryColor(notice.category).bg} ${getCategoryColor(notice.category).text}`}>
                        {getCategoryLabel(notice.category)}
                    </span>
                    {notice.publishStatus === 'draft' && (
                        <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-[5px] text-[15px] font-semibold bg-orange-500 text-white">
                            임시저장
                        </span>
                    )}
                    {notice.publishStatus === 'private' && (
                        <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-[5px] text-[15px] font-semibold bg-gray-500 text-white">
                            비공개
                        </span>
                    )}
                </div>

                {/* 제목 */}
                <h1 className="text-[40px] font-bold text-[#111827] mb-6 leading-tight">{notice.title}</h1>

                {/* 메타 정보 */}
                <div className="flex items-center gap-6 text-[17.5px] text-[#6B7280] pb-6 mb-8 border-b-[1.25px] border-[#E5E7EB]">
                    <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{new Date(notice.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>{notice.viewCount || 0}회</span>
                    </div>
                    {notice.startDate && notice.endDate && (
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{notice.startDate} ~ {notice.endDate}</span>
                        </div>
                    )}
                </div>

                {/* 내용 */}
                <div
                    className="prose prose-lg max-w-none mb-12 text-[#374151] leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: notice.content }}
                />

                {/* 첨부파일 */}
                {notice.attachments && notice.attachments.length > 0 && (
                    <div className="mb-12 p-6 bg-gray-50 rounded-lg border border-gray-200">
                        <h3 className="text-[20px] font-semibold text-[#111827] mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                            첨부파일
                        </h3>
                        <ul className="space-y-2">
                            {notice.attachments.map((file, index) => (
                                <li key={index}>
                                    <a
                                        href={file.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 text-[#039CB9] hover:text-[#02545E] transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <span>{file.fileName}</span>
                                        <span className="text-[15px] text-gray-500">({(file.fileSize / 1024).toFixed(1)}KB)</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* 버튼 영역 */}
                <div className="flex justify-between items-center pt-8 border-t-[1.25px] border-[#E5E7EB]">
                    <Button
                        status="cancle"
                        onClick={() => router.push('/news')}
                        className="hover:bg-[#DDDDDD]/12 transition-colors px-[37.5px] py-[15px]"
                    >
                        목록으로
                    </Button>

                    {isAdmin && (
                        <div className="flex gap-3">
                            <Button
                                status="create"
                                onClick={() => router.push(`/news/notice/edit/${id}`)}
                                className="px-[37.5px] py-[15px]"
                            >
                                수정
                            </Button>
                            <Button
                                status="cancle"
                                onClick={handleDelete}
                                className="hover:bg-[#DDDDDD]/12 transition-colors px-[37.5px] py-[15px]"
                            >
                                삭제
                            </Button>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}

