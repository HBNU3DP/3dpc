'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from '@/widgets/hero-background';
import Button from '@/shared/ui/button';
import { NoticeForm } from '@/features/news/notice/ui/notice-form';
import { initialNoticeFormState, type NoticeFormState } from '@/features/news/notice/types';
import type { Notice } from '@/types';

export default function NoticeEditPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [formData, setFormData] = useState<NoticeFormState>(initialNoticeFormState);

    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 기존 데이터 로드
    useEffect(() => {
        const fetchNotice = async () => {
            try {
                setIsFetching(true);
                const response = await fetch(`/api/notices/${id}`);
                
                if (!response.ok) {
                    throw new Error('공지사항 정보를 불러오는데 실패했습니다');
                }

                const result = await response.json();
                const notice = result.data as Notice;
                
                // API 데이터를 폼 상태로 변환
                setFormData({
                    category: notice.category,
                    publishStatus: notice.publishStatus,
                    title: notice.title,
                    file: [],
                    content: notice.content,
                    startDate: notice.startDate || "",
                    endDate: notice.endDate || ""
                });
            } catch (err) {
                console.error('Fetch notice error:', err);
                setError(err instanceof Error ? err.message : '데이터 로드 실패');
                alert('공지사항 정보를 불러오는데 실패했습니다');
                router.push('/news');
            } finally {
                setIsFetching(false);
            }
        };

        if (id) {
            fetchNotice();
        }
    }, [id, router]);

    // 폼 필드 업데이트
    const updateFormField = useCallback((field: keyof NoticeFormState, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }, []);

    // 유효성 검사
    const validateForm = useCallback(() => {
        if (!formData.title.trim()) {
            alert('제목을 입력해주세요');
            return false;
        }
        if (!formData.content.trim()) {
            alert('내용을 입력해주세요');
            return false;
        }
        if (formData.startDate && formData.endDate) {
            const startDate = new Date(formData.startDate);
            const endDate = new Date(formData.endDate);
            const now = new Date();
            now.setHours(0, 0, 0, 0);

            if (startDate > endDate) {
                alert('게시 시작일은 종료일보다 이전이어야 합니다');
                return false;
            }

            // 게시 상태일 때만 종료일 검증
            if (formData.publishStatus === 'published' && endDate < now) {
                alert('게시 종료일이 이미 지났습니다. 종료일을 오늘 이후로 설정해주세요.');
                return false;
            }
        }
        return true;
    }, [formData]);

    // 수정 핸들러
    const handleUpdate = useCallback(async () => {
        try {
            setIsLoading(true);

            if (!validateForm()) {
                setIsLoading(false);
                return;
            }

            const token = localStorage.getItem('token');
            if (!token) {
                alert('로그인이 필요합니다');
                router.push('/login');
                return;
            }

            const payload = {
                title: formData.title,
                content: formData.content,
                category: formData.category,
                publishStatus: formData.publishStatus,
                startDate: formData.startDate || undefined,
                endDate: formData.endDate || undefined,
            };

            const response = await fetch(`/api/notices/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '수정 실패');
            }

            await response.json();
            alert('수정되었습니다');
            router.push(`/news/notice/${id}`);

        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, id, router, validateForm]);

    // 취소 함수
    const handleCancel = () => {
        if (confirm('수정을 취소하시겠습니까? 변경사항이 저장되지 않습니다.')) {
            router.push(`/news/notice/${id}`);
        }
    };

    if (isFetching) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-text-description text-16">공지사항 정보를 불러오는 중...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-red-500 text-16">오류: {error}</div>
            </div>
        );
    }

    return (
        <>
            <header>
                <HeroBackground
                    title="공지사항 수정"
                    description="공지사항을 수정합니다."
                />
            </header>

            <main>
                <NoticeForm
                    formData={formData}
                    onUpdatedField={updateFormField}
                />
            </main>

            <footer className="flex gap-[32.5px] justify-end mt-[31.25px] mb-[106.25px]">
                <Button
                    status="cancle"
                    onClick={handleCancel}
                    disabled={isLoading}
                    className="hover:bg-[#DDDDDD]/12 transition-colors px-[37.5px] py-[15px]"
                >
                    취소
                </Button>
                <Button
                    status="create"
                    onClick={handleUpdate}
                    disabled={isLoading}
                    className="px-[37.5px] py-[15px]"
                >
                    {isLoading ? '수정 중...' : '수정 완료'}
                </Button>
            </footer>
        </>
    );
}

