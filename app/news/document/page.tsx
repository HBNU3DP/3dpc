'use client';

import { useState, useCallback } from 'react';
import { HeroBackground } from "@/widgets/hero-background";
import { DefaultInfo } from '@/features/news/document/ui/default-info';
import { DetailInfo } from '@/features/news/document/ui/detail-info';
import { AdditionalInfo } from '@/features/news/document/ui/additional-info';
import { DocumentFormState, initialDocumentForm, toApiPayload } from '@/features/news/document/types';
import { useRouter } from 'next/navigation';
import Button from '@/shared/ui/button';
import { LoadingOverlay } from '@/shared/ui/skeleton';


export default function DocumentPage() {
    const [formData, setFormData] = useState<DocumentFormState>(initialDocumentForm);
    const [isLoading, setIsLoading] = useState<boolean>(false); // 로딩 상태

    const router = useRouter();

    // MARK: 폼 필드 업데이트
    function handleUpdateField(field: keyof DocumentFormState, value: any) {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }

    // MARK: 필드 검증
    const validateForm = (): boolean => {
        if (!formData.materialType) {
            alert('자료 유형을 선택해주세요');
            return false;
        }
        if (!formData.title.trim()) {
            alert('제목을 입력해주세요');
            return false;
        }
        
        // 자료 유형에 따른 필수 필드 검증
        if (formData.materialType === '특허') {
            // 특허: 출원인 필수
            if (!formData.applicant?.trim()) {
                alert('출원인을 입력해주세요');
                return false;
            }
        } else {
            // 논문: 주저자, 발행처 필수
            if (!formData.firstAuthor.trim()) {
                alert('제1저자를 입력해주세요');
                return false;
            }
            if (!formData.publication.trim()) {
                alert('발행처를 입력해주세요');
                return false;
            }
        }
        
        if (!formData.publishedDate) {
            alert('발행일을 선택해주세요');
            return false;
        }
        if (!formData.summary.trim()) {
            alert('요약을 입력해주세요');
            return false;
        }
        return true;
    };

    // MARK: 임시저장 핸들러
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

            // 첨부 파일 업로드
            const attachmentUrls: string[] = [];
            for (const file of formData.attachmentFiles) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', file);
                uploadFormData.append('domain', 'research');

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
                attachmentUrls.push(uploadResult.file.url);
            }

            const payload = toApiPayload({
                ...formData,
                attachmentUrls,
                publishStatus: 'draft'
            });

            const response = await fetch('/api/research', {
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
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, router]);

    // MARK: 게시하기 핸들러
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

            // 첨부 파일 업로드
            const attachmentUrls: string[] = [];
            for (const file of formData.attachmentFiles) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', file);
                uploadFormData.append('domain', 'research');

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
                attachmentUrls.push(uploadResult.file.url);
            }

            const payload = toApiPayload({
                ...formData,
                attachmentUrls
            });

            const response = await fetch('/api/research', {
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

        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, router]);

    return (
        <>
            {isLoading && <LoadingOverlay message="연구자료를 저장 중입니다..." />}
            <header>
                <HeroBackground
                    title="소식 및 자료"
                    description="최신 공지사항, 언론보도, 연구자료를 확인하세요"
                />
                {/* TODO: 스타일 유틸 폰트 사이즈 수정(text-[20px]적용되도록) */}
                <p className='section-title-en mt-14 text-[20px]'>Documentation</p>
                <h1 className='section-title-ko'>연구자료 작성</h1>
                <p className='section-description'>연구 성과를 체계적으로 관리하고 공유할 수 있습니다</p>
            </header>

            <main className='flex-1 flex flex-col gap-[25px]'>
                <DefaultInfo
                    formData={formData}
                    onUpdatedField={handleUpdateField}
                />
                <DetailInfo
                    formData={formData}
                    onUpdatedField={handleUpdateField}
                />
                <AdditionalInfo 
                    formData={formData}
                    onUpdatedField={handleUpdateField}
                />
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