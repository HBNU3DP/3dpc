'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ActivityFormState, initialActivityFrom, toApiPayload } from '@/features/news/activity/types';
import { HeroBackground } from "@/widgets/hero-background";
import { BasicInput } from '@/features/news/activity/ui/basic-input';
import { ActivityContents } from '@/features/news/activity/ui/contents-input';
import { ActivityFiles } from '@/features/news/activity/ui/file-input';
import { ActivityPostSettings } from '@/features/news/activity/ui/post-setting';
import Button from '@/shared/ui/button';
import { LoadingOverlay } from '@/shared/ui/skeleton';


export default function CreateActivity() {
    const router = useRouter();
    const [formData, setFormData] = useState<ActivityFormState>(initialActivityFrom);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');


    // TODO: utils로 분리 가능해 보임 or 커스텀 훅
    const updateFormField = useCallback((field: keyof ActivityFormState, value: any) => {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
        }, []);
    
    const validateForm = (): boolean => {
        if (!formData.author.trim()) {
            alert('작성자를 입력해주세요.')
            return false;
        }

        if (!formData.date.trim()) {
            alert('활동 일시를 입력해주세요.')
            return false;
        }

        if (!formData.location.trim()) {
            alert('활동 장소를 입력해주세요.')
            return false;
        }

        if (!formData.content.trim() && formData.content.length >= 50 ) {
            alert('활동 내용을 50자 이상 입력해주세요.')
            return false;
        }

        if (!formData.mainImageUrl.trim()) {
            alert('메인 이미지를 등록해주세요.')
            return false;
        }

        return true;
    };


    const handleSaveDraft = useCallback(async () => {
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

            // 메인 이미지 업로드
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

            // 추가 이미지 업로드
            const additionalImages: string[] = [];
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
                publishStatus: 'draft'
            };

            const response = await fetch('/api/activity', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '임시저장 실패');
            }

            await response.json();
            alert('임시저장되었습니다');
            router.push('/news');


        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally { setIsLoading(false)};
    }, [formData, router]);
    
    const handlePublish = useCallback(async () => {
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

            // 메인 이미지 업로드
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

            // 추가 이미지 업로드
            const additionalImages: string[] = [];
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

            const response = await fetch('/api/activity', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '저장 실패');
            }

            await response.json();
            alert('저장되었습니다');
            router.push('/news');


        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally { setIsLoading(false)};
    }, [formData, router]);


    return (
        <>
            {isLoading && <LoadingOverlay message="활동 내용을 저장 중입니다..." />}
            <header>
                <HeroBackground 
                    title="소식 및 자료"
                    description="최신 공지사항, 언론보도, 연구자료를 확인하세요"
                />
                <p className='section-title-en mt-14'>ACTIVITY</p>
                <h1 className='section-title-ko'>연구실 활동 글 작성</h1>
                <p className='section-description'>교육 사진 및 내용을  등록하고 관리합니다</p>
            </header>

            <main className='flex flex-col gap-[25px] mt-14'>
                <BasicInput formData={formData} onUpdateField={updateFormField}/>
                <ActivityContents formData={formData} onUpdateField={updateFormField}/>
                <ActivityFiles formData={formData} onUpdatedField={updateFormField}/>
                <ActivityPostSettings formData={formData} onUpdateField={updateFormField}/>
            </main>

            <footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
                <Button
                    status='cancle'
                    onClick={() => router.push('/news')}
                    className="hover:bg-[#DDDDDD]/12 transition-colors px-[30px] py-[12px]"
                    disabled={isLoading}
                >취소</Button>
                <Button
                    status='saveDraft'
                    onClick={handleSaveDraft}
                    className='px-[30px] py-[12px]'
                    disabled={isLoading}
                >임시저장</Button>
                <Button
                    status='create'
                    onClick={handlePublish}
                    className='px-[30px] py-[12px]'
                    disabled={isLoading}
                >게시하기</Button>

            </footer>
        </>
    );
}