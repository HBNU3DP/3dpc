'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { EducationFormState, initialFormState, toApiPayload, fromApiPayload } from '@/features/education/types';
import BasicInput from '@/features/education/ui/basic-input';
import { EducationInput } from '@/features/education/ui/education-contents';
import { AdditionalInput } from '@/features/education/ui/additional-info';
import Button from '@/shared/ui/button';
import type { Education } from '@/types';
import { LoadingOverlay } from '@/shared/ui/skeleton';

export default function EducationEdit() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [formData, setFormData] = useState<EducationFormState>(initialFormState);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 기존 데이터 로드
    useEffect(() => {
        const fetchEducation = async () => {
            try {
                setIsFetching(true);
                const response = await fetch(`/api/education/${id}`);
                
                if (!response.ok) {
                    throw new Error('교육 정보를 불러오는데 실패했습니다');
                }

                const result = await response.json();
                const education = result.data as Education;
                
                // API 데이터를 폼 상태로 변환
                const formState = fromApiPayload(education);
                setFormData({
                    ...formState,
                    imageFile: null, // File 객체는 null로 초기화
                });
            } catch (err) {
                console.error('Fetch education error:', err);
                setError(err instanceof Error ? err.message : '데이터 로드 실패');
                alert('교육 정보를 불러오는데 실패했습니다');
                router.push('/education');
            } finally {
                setIsFetching(false);
            }
        };

        if (id) {
            fetchEducation();
        }
    }, [id, router]);

    // 폼 필드 업데이트
    const updateFormField = useCallback((field: keyof EducationFormState, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    // 필수 필드 검증
    const validateForm = useCallback((): boolean => {
        console.log('Validating form data:', formData);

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
        return true;
    }, [formData]);

    // 수정 완료 함수
    const handleUpdate = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            console.log('Starting update process...');
            console.log('Form data:', formData);

            if (!validateForm()) {
                setIsLoading(false);
                return;
            }

            // publishStatus 검증
            if (!formData.publishStatus) {
                alert('게시 상태를 선택해주세요');
                setIsLoading(false);
                return;
            }

            const token = localStorage.getItem('token');
            if (!token) {
                alert('로그인이 필요합니다');
                router.push('/login');
                return;
            }

            // 새 이미지가 있으면 S3에 업로드
            let imageUrl = formData.imageUrl;
            if (formData.imageFile) {
                console.log('Uploading new image...');
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain', 'education');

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
                console.log('Image uploaded:', imageUrl);
            }

            const payload = toApiPayload({
                ...formData,
                imageUrl: imageUrl,
                publishStatus: formData.publishStatus // 드롭다운에서 선택한 상태 사용
            });

            console.log('Sending update request with payload:', payload);

            const response = await fetch(`/api/education/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            console.log('Response status:', response.status);

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Update error:', errorData);
                throw new Error(errorData.error || '수정 실패');
            }

            const result = await response.json();
            console.log('Update successful:', result);

            alert('수정되었습니다');
            router.push('/education');

        } catch (err) {
            console.error('Update error:', err);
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
            router.push('/education');
        }
    };

    if (isFetching) {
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

    return (
        <div className="w-full flex flex-col gap-20">
            {/* 헤더 */}
            <div className="flex flex-col gap-4">
                <h1 className="section-title-ko">교육 수정</h1>
                <p className="section-description">교육 정보를 수정합니다</p>
            </div>

            {/* 에러 메시지 */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
                    {error}
                </div>
            )}

            {/* 폼 */}
            <div className="flex flex-col gap-10">
                {/* 기본 정보 */}
                <BasicInput
                    formData={formData}
                    onUpdateField={updateFormField}
                />

                {/* 교육 내용 */}
                <EducationInput
                    formData={formData}
                    onUpdateField={updateFormField}
                />

                {/* 추가 정보 */}
                <AdditionalInput
                    formData={formData}
                    onUpdateField={updateFormField}
                />

                {/* 버튼 그룹 */}
                <footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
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
                        className="px-[30px] py-[12px]"
                    >
                        {isLoading ? '수정 중...' : '수정 완료'}
                    </Button>
                </footer>
            </div>
        </div>
    );
}

