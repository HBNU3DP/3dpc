'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from '@/widgets/hero-background';
import { ApplicaionForm } from '@/features/solution/ui/application-form';
import { ApplicaionFormState, initialApplicationFormState, toApiPayload, fromApiPayload } from '@/features/solution/types';
import { getValidToken, logout } from '@/shared/lib/auth-utils';
import Button from '@/shared/ui/button';
import type { Application } from '@/types';
import { LoadingOverlay } from '@/shared/ui/skeleton';

export default function EditApplicationPage() {
    const router = useRouter();
    const params = useParams();
    const [id, setId] = useState<string | null>(null);

    const [formData, setFormData] = useState<ApplicaionFormState>(initialApplicationFormState);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // params에서 id 추출
    useEffect(() => {
        if (params.id) {
            setId(params.id as string);
        }
    }, [params]);

    // 기존 데이터 불러오기
    useEffect(() => {
        if (!id) return;

        async function fetchApplication() {
            try {
                setIsFetching(true);

                const token = getValidToken();
                if (!token) {
                    alert('로그인이 필요합니다');
                    logout('/admin/login');
                    return;
                }

                const response = await fetch(`/api/applications/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || '데이터를 불러오는데 실패했습니다');
                }

                const result = await response.json();
                if (result.success && result.data) {
                    setFormData(fromApiPayload(result.data as Application));
                }
            } catch (err) {
                const message = err instanceof Error ? err.message : '데이터를 불러오는데 실패했습니다';
                setError(message);
                alert(message);
                router.push('/solution');
            } finally {
                setIsFetching(false);
            }
        }

        fetchApplication();
    }, [id, router]);

    const updateFormField = useCallback((field: keyof ApplicaionFormState, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    // 임시저장 핸들러
    const handleSaveDraft = useCallback(async () => {
        try {
            setIsLoading(true);

            const token = getValidToken();
            if (!token) {
                alert('로그인이 필요합니다. 토큰이 만료되었거나 존재하지 않습니다.');
                logout('/admin/login');
                return;
            }

            // 이미지 업로드 (새 이미지가 있는 경우)
            if (formData.imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain', 'application');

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

                if (uploadResult.file?.url) {
                    updateFormField('imageUrl', uploadResult.file.url);
                }
            }

            const payload = {
                ...toApiPayload(formData, 'draft'),
            };

            const response = await fetch(`/api/applications/${id}`, {
                method: 'PUT',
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

        } catch (err) {
            const message = err instanceof Error ? err.message : '오류가 발생했습니다';
            setError(message);
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, id, router, updateFormField]);

    // 게시하기 핸들러
    const handlePublish = useCallback(async () => {
        try {
            setIsLoading(true);

            const token = getValidToken();
            if (!token) {
                alert('로그인이 필요합니다. 토큰이 만료되었거나 존재하지 않습니다.');
                logout('/admin/login');
                return;
            }

            // 이미지 업로드 (새 이미지가 있는 경우)
            if (formData.imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain', 'application');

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

                if (uploadResult.file?.url) {
                    updateFormField('imageUrl', uploadResult.file.url);
                }
            }

            const payload = {
                ...toApiPayload(formData, 'publish'),
            };

            const response = await fetch(`/api/applications/${id}`, {
                method: 'PUT',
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
            router.push('/solution');

        } catch (err) {
            const message = err instanceof Error ? err.message : '게시 중 오류가 발생했습니다';
            alert(`오류: ${message}`);
        } finally {
            setIsLoading(false);
        }
    }, [formData, id, router, updateFormField]);

    if (isFetching) {
        return (
            <div className="flex justify-center items-center py-20">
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

    if (error) {
        return (
            <div className="flex justify-center items-center py-20">
                <p className="text-red-500">{error}</p>
            </div>
        );
    }

    return (
        <>
            <header>
                <HeroBackground
                    title="콘텐츠 작성"
                    description="연구실의 다양한 소식 및 콘텐츠를 작성합니다."
                />
                <p className="section-title-en">MANAGEMENT</p>
                <h1 className="section-title-ko">산업별 적용 사례 관리</h1>
                <p className="section-description">3D프린팅 기술의 산업별 적용 사례를 등록하고 관리합니다</p>
            </header>

            {/* MARK: 폼 */}
            <ApplicaionForm
                formData={formData}
                onUpdatedField={updateFormField}
            />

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
                >수정 완료</Button>
            </footer>
        </>
    );
}

