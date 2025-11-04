'use client';

import { useCallback, useState } from "react";
import { useRouter } from 'next/navigation';
import { PressFormState, InitializePressForm } from '@/features/press/types';
import { PressInfoForm } from '@/features/press/ui/press-info-form';
import { HeroBackground } from "@/widgets/hero-background";
import Button from "@/src/shared/ui/button";
import { PressGuide } from '@/features/press/ui/press-guide';
import { PressPostConfig } from "@/features/press/ui/press-post-config";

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
        if (!formData.publishDate.trim()) {
            alert('보도일자를 지정해주세요');
            return false;
        }

        if (!formData.content?.trim()) {
            alert('기사 내용을 입력해주세요');
            return false;
        }
        return true;
    }


    // MARK: 임시 저장
    const handleSaveDraft = useCallback(async () => {

    },[formData, router]);



    // MARK: 게시하기
    const handlePublish = useCallback(async () => {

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

            <main className="flex gap-[30px] mt-[50px]">
                {/* MARK: 메인 콘텐츠 작성 */}
                <section id='press-main' className="flex-1">
                    <PressInfoForm formData={formData} onUpdatedField={onUpdatedField} maxSizeMB={10}/>
                    <section id='press-create-btn' className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
                        {/* MARK: - 버튼 위젯 */}
                        <Button 
                            status="cancle"
                            onClick={() => router.push('/news')}
                            className="hover:bg-[#DDDDDD]/12 transition-colors px-[30px] py-[12px]"
                            disabled={isLoading}
                        >
                            취소
                        </Button>
                        <Button 
                            status="saveDraft"
                            onClick={handleSaveDraft}
                            disabled={isLoading}
                            className='px-[30px] py-[12px]'
                        >
                            {isLoading ? '처리 중...' : '임시저장'}
                        </Button>
                        <Button 
                            status="create"
                            onClick={handlePublish}
                            disabled={isLoading}
                            className='px-[30px] py-[12px]'
                        >
                            {isLoading ? '처리 중...' : '게시하기'}
                        </Button>
                    </section>
                </section>

                {/* MARK: 우측 사이드 */}
                <section id='press-side' className="flex flex-col gap-[20px]">
                    <PressPostConfig formData={formData} onUpdatedField={onUpdatedField}/>
                    <PressGuide />
                </section>
            </main>

        </>
    );
};
