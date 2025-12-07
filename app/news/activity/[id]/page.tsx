'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ActivityFormState, initialActivityFrom } from '@/features/news/activity/types';
import { HeroBackground } from "@/widgets/hero-background";
import { BasicInput } from '@/features/news/activity/ui/basic-input';
import { ActivityContents } from '@/features/news/activity/ui/contents-input';
import { ActivityFiles } from '@/features/news/activity/ui/file-input';
import { ActivityPostSettings } from '@/features/news/activity/ui/post-setting';
import Button from '@/shared/ui/button';
import type { Activity } from '@/types';
import { LoadingOverlay } from '@/shared/ui/skeleton';

export default function ActivityEdit() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [formData, setFormData] = useState<ActivityFormState>(initialActivityFrom);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 기존 데이터 로드
    useEffect(() => {
        const fetchActivity = async () => {
            try {
                setIsFetching(true);
                const response = await fetch(`/api/activity/${id}`);
                
                if (!response.ok) {
                    throw new Error('활동 정보를 불러오는데 실패했습니다');
                }

                const result = await response.json();
                const activity = result.data as Activity;
                
                // API 데이터를 폼 상태로 변환
                setFormData({
                    title: activity.title,
                    content: activity.content,
                    author: activity.author,
                    date: activity.activityDate,
                    location: activity.location,
                    mainImageUrl: activity.mainImageUrl,
                    mainImageFile: null,
                    subImageUrls: activity.additionalImages || [],
                    subImageFiles: [],
                    publishStatus: activity.publishStatus
                });
            } catch (err) {
                console.error('Fetch activity error:', err);
                setError(err instanceof Error ? err.message : '데이터 로드 실패');
                alert('활동 정보를 불러오는데 실패했습니다');
                router.push('/news');
            } finally {
                setIsFetching(false);
            }
        };

        if (id) {
            fetchActivity();
        }
    }, [id, router]);

    const updateFormField = useCallback((field: keyof ActivityFormState, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const validateForm = (): boolean => {
        if (!formData.title.trim()) {
            alert('제목을 입력해주세요');
            return false;
        }
        if (!formData.author.trim()) {
            alert('작성자를 입력해주세요');
            return false;
        }
        if (!formData.date) {
            alert('활동 일시를 선택해주세요');
            return false;
        }
        if (!formData.location.trim()) {
            alert('활동 장소를 입력해주세요');
            return false;
        }
        if (!formData.content.trim()) {
            alert('활동 내용을 입력해주세요');
            return false;
        }
        if (!formData.mainImageUrl && !formData.mainImageFile) {
            alert('대표 이미지를 업로드해주세요');
            return false;
        }
        return true;
    };

    const handleCancel = () => {
        if (confirm('수정을 취소하시겠습니까?')) {
            router.push('/news');
        }
    };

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
                setIsLoading(false);
                return;
            }

            // 메인 이미지 업로드 (새로 선택한 경우만)
            let mainImageUrl = formData.mainImageUrl;
            if (formData.mainImageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.mainImageFile);
                uploadFormData.append('domain', 'activity');

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadFormData,
                });

                if (!uploadResponse.ok) {
                    throw new Error('메인 이미지 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();
                mainImageUrl = uploadResult.file.url;
            }

            // 추가 이미지 업로드 (새로 추가한 파일만)
            const additionalImages: string[] = [...(formData.subImageUrls || [])];
            for (const file of formData.subImageFiles) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', file);
                uploadFormData.append('domain', 'activity');

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadFormData,
                });

                if (!uploadResponse.ok) {
                    throw new Error('추가 이미지 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();
                additionalImages.push(uploadResult.file.url);
            }

            const payload = {
                title: formData.title,
                content: formData.content,
                author: formData.author,
                activityDate: formData.date,
                location: formData.location,
                mainImageUrl,
                additionalImages,
                publishStatus: formData.publishStatus
            };

            const response = await fetch(`/api/activity/${id}`, {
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
            router.push('/news');

        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, router, id]);

    if (isFetching) {
        return (
            <div className="flex justify-center items-center min-h-screen">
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

    return (
        <>
            <header>
                <HeroBackground
                    title="소식 및 자료"
                    description="최신 공지사항, 언론보도, 연구자료를 확인하세요"
                />
                <p className='section-title-en mt-14'>ACTIVITY</p>
                <h1 className='section-title-ko'>연구실 활동 수정</h1>
                <p className='section-description'>활동 내용을 수정합니다</p>
            </header>

            <main className='flex flex-col gap-[25px] mt-14'>
                <BasicInput formData={formData} onUpdateField={updateFormField}/>
                <ActivityContents formData={formData} onUpdateField={updateFormField}/>
                <ActivityFiles formData={formData} onUpdatedField={updateFormField}/>
                <ActivityPostSettings formData={formData} onUpdateField={updateFormField}/>
            </main>

            <footer className='flex gap-[26px] justify-end mt-[25px] mb-[85px]'>
                <Button
                    status="cancle"
                    onClick={handleCancel}
                    disabled={isLoading}
                    className="hover:bg-[#DDDDDD]/12 transition-colors px-[30px] py-[12px]"
                >
                    취소
                </Button>
                <Button
                    status="create"
                    onClick={handleUpdate}
                    disabled={isLoading}
                    className='px-[30px] py-[12px]'
                >
                    {isLoading ? '수정 중...' : '수정 완료'}
                </Button>
            </footer>
        </>
    );
}


