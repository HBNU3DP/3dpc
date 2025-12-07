'use client';

import { HeroBackground } from "@/widgets/hero-background";
import { useState, useCallback} from 'react';
import { useRouter } from 'next/navigation'
import { ApplicaionFormState, InitializeApplicationForm, toApiPayload } from '@/features/solution/types';
import { ApplicaionForm } from '@/features/solution/ui/application-form';
import Button from '@/shared/ui/button';
import { getValidToken, logout } from '@/shared/lib/auth-utils';
import { LoadingOverlay } from '@/shared/ui/skeleton';


export default function ApplicationManagmentPage() {
    const router = useRouter();
    const [formData, setFormData] = useState<ApplicaionFormState>(InitializeApplicationForm);
    const updateFormField = useCallback((field: keyof ApplicaionFormState, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }))
    }, []);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    // MARK: 폼 검증 



    // TODO: 핸들러 구현
    // MARK: 임시 저장 핸들러
    const handleSaveDraft = useCallback(async () => {
        try {
            setIsLoading(true);

            // TODO: 필드검증

            // 토큰 유효성 검증 (만료 시 자동 로그아웃)
            const token = getValidToken();
            if (!token) {
                alert('로그인이 필요합니다. 토큰이 만료되었거나 존재하지 않습니다.');
                logout('/admin/login');
                return;
            }

            let finalImageUrl = formData.imageUrl;

            // 이미지 업로드
            if (formData.imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain','application');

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

                // S3 URL 저장
                if (uploadResult.file?.url) {
                    finalImageUrl = uploadResult.file.url;
                }
            }

            const payload = {
                ...toApiPayload(formData, 'draft'),
                imageUrl: finalImageUrl  // S3 URL 사용
            }

            const response = await fetch('/api/applications', {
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
            router.push('/solution');

        } catch(err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally { setIsLoading(false);}
    },[formData,router])

    // MARK: 게시하기 핸들러
    const handlePublish = useCallback(async () => {
        try {
            setIsLoading(true);

            // 토큰 유효성 검증 (만료 시 자동 로그아웃)
            const token = getValidToken();
            if (!token) {
                alert('로그인이 필요합니다. 토큰이 만료되었거나 존재하지 않습니다.');
                logout('/admin/login');
                return;
            }

            let finalImageUrl = formData.imageUrl;

            // 이미지 업로드
            if (formData.imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain','application');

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

                // S3 URL 저장
                if (uploadResult.file?.url) {
                    finalImageUrl = uploadResult.file.url;
                    console.log('✅ S3 업로드 성공:', finalImageUrl);
                }
            }

            const payload = {
                ...toApiPayload(formData, 'publish'),
                imageUrl: finalImageUrl  // S3 URL 사용
            }

            console.log('📤 게시 payload:', payload);

            const response = await fetch('/api/applications', {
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
            alert('게시되었습니다');
            router.push('/solution');

        } catch(err) {
            const message = err instanceof Error ? err.message : '게시 중 오류가 발생했습니다';
            alert(`오류: ${message}`);
        } finally { setIsLoading(false); }
    },[formData, router]);

    return (
        <>
            {isLoading && <LoadingOverlay message="적용 사례를 저장 중입니다..." />}
            <header>
                {/* TODO: 제목 및 설명 수정 */}
                <HeroBackground
                    title="콘텐츠 작성"
                    description="연구실의 다양한 소식 및 콘텐츠를 작성합니다."
                />
                <p className="section-title-en">MANAGEMENT</p>
                <h1 className="section-title-ko">산업별 적용 사례 관리</h1>
                <p className="section-description">3D프린팅 기술의 산업별 적용 사례를 등록하고 관리합니다</p>
            </header>

            {/* MARK: 폼 */}
            <ApplicaionForm formData={formData} onUpdatedField={updateFormField}/>
            {/* MARK: 하단 버튼 */}
            <footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
                <Button
                    status='cancle'
                    onClick={() => router.push('/solution')}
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
};