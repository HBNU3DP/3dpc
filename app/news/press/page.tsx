'use client';

import { useCallback, useState } from "react";
import { useRouter } from 'next/navigation';
import { PressFormState, InitializePressForm } from '@/features/news/press/types';
import { PressInfoForm } from '@/features/news/press/ui/press-info-form';
import { HeroBackground } from "@/widgets/hero-background";
import Button from "@/shared/ui/button";
import { PressGuide } from '@/features/news/press/ui/press-guide';
import { PressPostConfig } from "@/features/news/press/ui/press-post-config";

export default function PressCreate() {
    const router = useRouter();
    const [formData, setFormData] = useState<PressFormState>(InitializePressForm)
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const onUpdatedField = useCallback((field: keyof PressFormState, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    // MARK: 필드 검증
    // TODO: utils로 분리
    const validateForm = (): boolean => {
        if (!formData.title.trim()) {
            alert('제목을 입력해주세요');
            return false;
        }
        if (!formData.mediaName.trim()) {
            alert('언론사를 입력해주세요');
            return false;
        }
        if (!formData.publishDate.trim()) {
            alert('보도일자를 지정해주세요');
            return false;
        }
        if (!formData.originalUrl.trim()) {
            alert('원문 링크를 입력해주세요');
            return false;
        }
        return true;
    }


    // MARK: 임시 저장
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

            // 이미지 업로드
            let imageUrl = formData.imageUrl;
            if (formData.imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain', 'press');

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadFormData,
                });

                if (!uploadResponse.ok) {
                    throw new Error('이미지 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();
                imageUrl = uploadResult.file.url;
            }

            const payload = {
                title: formData.title,
                mediaName: formData.mediaName,
                publishDate: formData.publishDate,
                journalistName: formData.journalistName,
                sourceUrl: formData.originalUrl,
                summary: formData.summary,
                content: formData.content,
                imageUrl,
                tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
                publishStatus: 'draft'
            };

            const response = await fetch('/api/press', {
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
    },[formData, router]);

    // MARK: 게시하기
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

            // 이미지 업로드
            let imageUrl = formData.imageUrl;
            if (formData.imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain', 'press');

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadFormData,
                });

                if (!uploadResponse.ok) {
                    throw new Error('이미지 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();
                imageUrl = uploadResult.file.url;
            }

            const payload = {
                title: formData.title,
                mediaName: formData.mediaName,
                publishDate: formData.publishDate,
                journalistName: formData.journalistName,
                sourceUrl: formData.originalUrl,
                summary: formData.summary,
                content: formData.content,
                imageUrl,
                tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
                publishStatus: formData.publishStatus
            };

            const response = await fetch('/api/press', {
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
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, router]);



    return (
        <>
            <header>
                <HeroBackground 
                    title="콘텐츠 작성"
                    description="연구실의 다양한 소식 및 콘텐츠를 작성합니다."
                />
                <div className="mt-14">
                    <p className="section-title-en">PRESS</p>
                    <h1 className="section-title-ko">언론보도 작성</h1>
                    <p className="section-description">언론에 보도된 사업단 관련 기사를 등록해주세요</p>
                </div>
            </header>

            <main className="flex gap-[37.5px] mt-[62.5px]">
                {/* MARK: 메인 콘텐츠 작성 */}
                <section id='press-main' className="flex-1">
                    <PressInfoForm formData={formData} onUpdatedField={onUpdatedField} maxSizeMB={10}/>
                    <section id='press-create-btn' className="flex gap-[32.5px] justify-end mt-[31.25px] mb-[106.25px]">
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
                    </section>
                </section>

                {/* MARK: 우측 사이드 */}
                <section id='press-side' className="flex flex-col gap-[25px]">
                    <PressPostConfig formData={formData} onUpdatedField={onUpdatedField}/>
                    <PressGuide />
                </section>
            </main>

        </>
    );
};
