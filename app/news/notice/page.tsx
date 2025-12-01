
'use client';


import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { HeroBackground } from "@/widgets/hero-background";
import { NoticeForm } from '@/features/news/notice/ui/notice-form';
import { initialNoticeFormState } from '@/features/news/notice/types';
import { NoticeFormState } from '@/features/news/notice/types';
import Button from '@/shared/ui/button';
import { toApiPayload } from '@/features/news/notice/types';

export default function CreateContents() {
    const router = useRouter();
    const [formData, setFormData] = useState<NoticeFormState>(initialNoticeFormState);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    // MARK: - 폼 필드 업데이트 함수
    const updateFormField = useCallback((field: keyof NoticeFormState, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    // MARK: 필드 검증
    // TODO: utils로 분리
    const validateForm = (isDraft: boolean = false): boolean => {
        if (!formData.title.trim()) {
            alert('제목을 입력해주세요');
            return false;
        }
        if (!formData.category.trim()) {
            alert('카테고리를 선택해주세요');
            return false;
        }

        if (!formData.content.trim()) {
            alert('내용을 입력해주세요');
            return false;
        }

        if (!formData.startDate) {
            alert('게시 시작일을 선택해주세요');
            return false;
        }
        if (!formData.endDate) {
            alert('게시 종료일을 선택해주세요');
            return false;
        }

        // 날짜 유효성 검사
        const startDate = new Date(formData.startDate);
        const endDate = new Date(formData.endDate);
        const now = new Date();
        now.setHours(0, 0, 0, 0); // 시간 제거하고 날짜만 비교

        if (startDate > endDate) {
            alert('게시 시작일은 종료일보다 이전이어야 합니다');
            return false;
        }

        // 게시하기일 때만 종료일 검증 (임시저장은 과거 날짜 허용)
        if (!isDraft && endDate < now) {
            alert('게시 종료일이 이미 지났습니다. 종료일을 오늘 이후로 설정해주세요.');
            return false;
        }

        return true;
    }


    // MARK: - 임시 저장 핸들러
    // TODO: utils로 분리
    const handleSaveDraft = useCallback(async () => {
        try {
            setIsLoading(true);

            if (!validateForm(true)) { // 임시저장은 과거 날짜 허용
                setIsLoading(false);
                return;
            }
            const token = localStorage.getItem('token')

            const attachments = [];

            for (const file of formData.file) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', file);
                uploadFormData.append('domain', 'notices');  // 도메인 지정

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadFormData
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
                attachments: attachments
            }


            const response = await fetch('/api/notices', {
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
        } catch(err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    },[formData, router]);

    // MARK: - 게시하기 핸들러
    const handlePublish = useCallback(async () => {
        try {
            setIsLoading(true);

            if (!validateForm(false)) { // 게시하기는 과거 날짜 불허
                setIsLoading(false);
                return;
            }
            const token = localStorage.getItem('token')

            const attachments = [];

            for (const file of formData.file) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', file);
                uploadFormData.append('domain', 'notices');  // 도메인 지정

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadFormData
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
                attachments: attachments
            }


            const response = await fetch('/api/notices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '게시 실패');
            }
            await response.json();
            alert('게시되었습니다');
            router.push('/news');
        } catch(err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    },[formData, router]);

    return (
        <>
            <header>
                <HeroBackground 
                    title="콘텐츠 작성"
                    description="연구실의 다양한 소식 및 콘텐츠를 작성합니다."
                />
                
                
            </header>

            <main>
                <NoticeForm
                    formData={formData}
                    onUpdatedField={updateFormField}
                />
            </main>
            <footer className="flex gap-[32.5px] justify-end mt-[31.25px] mb-[106.25px]">
                {/* MARK: - 버튼 위젯 */}
                <Button 
                    status="cancle"
                    onClick={() => router.push('/news')}
                    className="hover:bg-[#DDDDDD]/12 transition-colors px-[37.5px] py-[15px]"
                    disabled={isLoading}
                >
                    취소
                </Button>
                <Button 
                    status="saveDraft"
                    onClick={handleSaveDraft}
                    disabled={isLoading}
                    className='px-[37.5px] py-[15px]'
                >
                    {isLoading ? '처리 중...' : '임시저장'}
                </Button>
                <Button 
                    status="create"
                    onClick={handlePublish}
                    disabled={isLoading}
                    className='px-[37.5px] py-[15px]'
                >
                    {isLoading ? '처리 중...' : '게시하기'}
                </Button>
            </footer>
        </>
    );
}
