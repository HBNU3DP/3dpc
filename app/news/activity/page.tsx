'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ActivityFormState, initialActivityFrom, toApiPayload } from '@/features/activity/types';
import { HeroBackground } from "@/widgets/hero-background";
import { BasicInput } from '@/features/activity/ui/basic-input';
import { ActivityContents } from '@/features/activity/ui/contents-input';
import { ActivityFiles } from '@/features/activity/ui/file-input';
import { ActivityPostSettings } from '@/features/activity/ui/post-setting';
import Button from '@/src/shared/ui/button';


export default function CreateActivity() {
    const router = useRouter();
    const [formData, setFormData] = useState<ActivityFormState>(initialActivityFrom);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');


    // TODO: utils로 분리 가능해 보임 or 커스텀 훅
    const updateFormField = useCallback((field: keyof ActivityFormState, value: string) => {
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

        if (!formData.mainImage.trim()) {
            alert('메인 이미지를 등록해주세요.')
            return false;
        }

        return true;
    };


    const handleSaveDraft = useCallback(async () => {
        try {
            setIsLoading(true);

            if (!validateForm) {
                setIsLoading(false);
                return;
            }

            const token = localStorage.getItem('token');
            const allFiles = [formData.mainImage, ...formData.subImages];
            const attachments = [];

            for (const file of allFiles) {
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
                    throw new Error('파일 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();

                attachments.push({
                    fileName: uploadResult.file.name,
                    fileUrl: uploadResult.file.url,
                    fileSize: uploadResult.file.size,
                    fileType: uploadResult.file.type
                });
            }

            const payload = {
                ...toApiPayload(formData, 'draft'),
                attachments: attachments,
            }

            const response = await fetch('/api/activities', {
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

            if (!validateForm) {
                setIsLoading(false);
                return;
            }

            const token = localStorage.getItem('token');
            const allFiles = [formData.mainImage, ...formData.subImages];
            const attachments = [];

            for (const file of allFiles) {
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
                    throw new Error('파일 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();

                attachments.push({
                    fileName: uploadResult.file.name,
                    fileUrl: uploadResult.file.url,
                    fileSize: uploadResult.file.size,
                    fileType: uploadResult.file.type
                });
            }

            const payload = {
                ...toApiPayload(formData, 'published'),
                attachments: attachments,
            }

            const response = await fetch('/api/activities', {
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
            <header>
                <HeroBackground 
                    title="소식 및 자료"
                    description="최신 공지사항, 언론보도, 연구자료를 확인하세요"
                />
            </header>

            <main className='flex flex-col gap-[25px]'>
                <BasicInput formData={formData} onUpdateField={updateFormField}/>
                <ActivityContents formData={formData} onUpdateField={updateFormField}/>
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