
'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { EducationFormState, initialFormState, toApiPayload } from '@/src/features/education/types';
import { HeroBackground } from "@/widgets/hero-background";
import BasicInput from "@/src/features/education/ui/basic-input";
import { EducationInput } from "@/src/features/education/ui/education-contents";
import { AdditionalInput } from "@/src/features/education/ui/additional-info";
import Button from '@/shared/ui/button';

export default function EducationRegister() {
    const router = useRouter();

    // MARK: - 폼 상태 관리
    const [formData, setFormData] = useState<EducationFormState>(initialFormState);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // MARK: - 폼 필드 업데이트 함수
    const updateFormField = useCallback((field: keyof EducationFormState, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);



    // MARK: - 필수 필드 검증
    const validateForm = (): boolean => {
        if (!formData.title.trim()) {
            alert('교육 제목을 입력해주세요');
            return false;
        }
        if (!formData.courseName.trim()) {
            alert('교육 과정을 입력해주세요');
            return false;
        }
        if (!formData.count.trim()) {
            alert('수료 인원을 입력해주세요');
            return false;
        }
        if (!formData.startDate) {
            alert('교육 시작일을 선택해주세요');
            return false;
        }
        if (!formData.endDate) {
            alert('교육 종료일을 선택해주세요');
            return false;
        }
        if (!formData.location.trim()) {
            alert('교육 장소를 입력해주세요');
            return false;
        }
        if (!formData.content.trim()) {
            alert('교육 설명을 입력해주세요');
            return false;
        }
        if (!formData.instructor.trim()) {
            alert('강사진을 입력해주세요');
            return false;
        }
        if (!formData.publishStatus) {
            alert('게시 상태를 선택해주세요');
            return false;
        }
        return true;
    };

    // MARK: - 임시저장 함수 (비공개 상태)
    const handleSaveDraft = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            // 필수 필드 검증
            if (!validateForm()) {
                setIsLoading(false);
                return;
            }

            // FIXME: 하드코딩 된 토큰(24h)
            const token = localStorage.getItem('token') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJlbWFpbCI6ImFkbWluQDNkcGMuY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYxMjQyNjMwLCJleHAiOjE3NjEzMjkwMzB9.wJoOTnCrQkMFtzvXd2L5VQP295iLdAo3InR0qIQMyvw';

            // 이미지가 있으면 S3에 업로드
            let imageUrl = formData.imageUrl;
            if (formData.imageFile) {
                // File 객체가 있으면 S3에 업로드
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    body: uploadFormData,
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!uploadResponse.ok) {
                    const errorData = await uploadResponse.json();
                    throw new Error(errorData.error || '이미지 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();
                imageUrl = uploadResult.file.url;
            }

            const payload = toApiPayload({
                ...formData,
                imageUrl: imageUrl,
                publishStatus: 'close' // 비공개 상태 (관리자만 볼 수 있음)
            });

            const response = await fetch('/api/education', {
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
            router.push('/education');

        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, router]);

    // MARK: - 게시 함수 (공개 상태)
    const handlePublish = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            // 필수 필드 검증
            if (!validateForm()) {
                setIsLoading(false);
                return;
            }

            // FIXME: 토큰 하드 코딩(24h)
            const token = localStorage.getItem('token') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJlbWFpbCI6ImFkbWluQDNkcGMuY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzYxMjQyNjMwLCJleHAiOjE3NjEzMjkwMzB9.wJoOTnCrQkMFtzvXd2L5VQP295iLdAo3InR0qIQMyvw';

            // 이미지가 있으면 S3에 업로드
            let imageUrl = formData.imageUrl;
            if (formData.imageFile) {
                // File 객체가 있으면 S3에 업로드
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    body: uploadFormData,
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!uploadResponse.ok) {
                    const errorData = await uploadResponse.json();
                    throw new Error(errorData.error || '이미지 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();
                imageUrl = uploadResult.file.url;
            }

            const payload = toApiPayload({
                ...formData,
                imageUrl: imageUrl,
                publishStatus: 'open' // 공개 상태 (모두 볼 수 있음)
            });

            const response = await fetch('/api/education', {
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
            alert('교육이 게시되었습니다');
            router.push('/education');

        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, router]);

    return (
        <>
            {/* MARK: - 페이지 타이틀 */}
            <header>
                <HeroBackground 
                    title="교육 및 지원"
                    description="3D프린팅 전문인력 양성과 기업 지원을 통해 산업 생태계 발전에 기여합니다"
                />
                <p className="section-title-en mt-[25px]">MANAGEMENT</p>
                <h1 className="section-title-ko">교육 등록 및 관리</h1>
                <p className="section-description">교육 사진 및 내용을 등록하고 관리합니다.</p>
            </header>

            <main className="flex flex-col gap-[25px]">
                {/* MARK: - 기본 정보 위젯*/}
                <BasicInput
                    formData={formData}
                    onUpdateField={updateFormField}
                />

                {/* MARK: - 교육 내용 위젯*/}
                <EducationInput 
                    formData={formData}
                    onUpdateField={updateFormField}
                />

                {/* MARK: - 추가 정보 위젯*/}
                <AdditionalInput 
                    formData={formData}
                    onUpdateField={updateFormField}
                />
            </main>

            <footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
                {/* MARK: - 버튼 위젯 */}
                <Button 
                    status="cancle"
                    onClick={() => router.push('/education')}
                    className="hover:bg-[#DDDDDD]/12 transition-colors"
                    disabled={isLoading}
                >
                    취소
                </Button>
                <Button 
                    status="saveDraft"
                    onClick={handleSaveDraft}
                    disabled={isLoading}
                >
                    {isLoading ? '처리 중...' : '임시저장'}
                </Button>
                <Button 
                    status="create"
                    onClick={handlePublish}
                    disabled={isLoading}
                >
                    {isLoading ? '처리 중...' : '게시하기'}
                </Button>
            </footer>
        </>
    );
}
