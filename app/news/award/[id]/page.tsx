'use client';

import { useState, useCallback, useEffect, useRef, DragEvent, ChangeEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from "@/widgets/hero-background";
import { InputField } from '@/shared/ui/input';
import { DatePickerPopover } from '@/shared/ui/date-picker-popover';
import { format } from "date-fns";
import Button from '@/shared/ui/button';
import Image from 'next/image';
import type { Award } from '@/types';

interface AwardFormState {
    title: string;
    awardDate: string;
    organization: string;
    recipient: string;
    imageFile: File | null;
    imagePreviewUrl: string;
    existingImageUrl: string; // 기존 이미지 URL (서버에서 불러온)
    publishStatus: 'draft' | 'published' | 'private';
}

const initialFormState: AwardFormState = {
    title: '',
    awardDate: '',
    organization: '',
    recipient: '',
    imageFile: null,
    imagePreviewUrl: '',
    existingImageUrl: '',
    publishStatus: 'published',
};

const ALLOW_EXT = ['.jpeg', '.jpg', '.png'];
const MAX_SIZE_MB = 10;

export default function AwardEditPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const inputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<AwardFormState>(initialFormState);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isFetching, setIsFetching] = useState<boolean>(true);
    const [isDragging, setIsDragging] = useState<boolean>(false);

    // 기존 데이터 로드
    useEffect(() => {
        const fetchAward = async () => {
            try {
                setIsFetching(true);
                const response = await fetch(`/api/award/${id}`);
                
                if (!response.ok) {
                    throw new Error('수상 내역 정보를 불러오는데 실패했습니다');
                }

                const result = await response.json();
                const award = result.data as Award;
                
                setFormData({
                    title: award.title,
                    awardDate: award.awardDate || '',
                    organization: award.organization || '',
                    recipient: award.recipient || '',
                    imageFile: null,
                    imagePreviewUrl: '',
                    existingImageUrl: award.imageUrl || '',
                    publishStatus: award.publishStatus,
                });
            } catch (err) {
                console.error('Fetch award error:', err);
                alert('수상 내역 정보를 불러오는데 실패했습니다');
                router.push('/news');
            } finally {
                setIsFetching(false);
            }
        };

        if (id) {
            fetchAward();
        }
    }, [id, router]);

    // 폼 필드 업데이트
    const updateField = useCallback((field: keyof AwardFormState, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }, []);

    // 드래그 이벤트 핸들러
    const onDragEnter = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const onDragOver = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const onDragLeave = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const onDragDrop = (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        handleImageFile(e.dataTransfer.files);
    };

    // 파일 선택 다이얼로그 열기
    const openFileDialog = () => {
        inputRef.current?.click();
    };

    // 파일 선택 핸들러
    const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleImageFile(e.target.files);
        e.target.value = "";
    };

    // 파일 검증
    const validateFile = (file: File): string | null => {
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
        const extOk = ALLOW_EXT.includes(ext);
        const sizeOk = file.size <= MAX_SIZE_MB * 1024 * 1024;

        if (!extOk) return "JPEG, JPG, PNG 형식만 업로드할 수 있어요.";
        if (!sizeOk) return `파일은 최대 ${MAX_SIZE_MB}MB 까지만 가능합니다.`;
        return null;
    };

    // 이미지 파일 처리 (로컬)
    const handleImageFile = (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const file = files[0];
        const err = validateFile(file);
        if (err) {
            alert(err);
            return;
        }

        setFormData(prev => ({
            ...prev,
            imageFile: file,
            imagePreviewUrl: URL.createObjectURL(file),
            existingImageUrl: '' // 새 이미지 업로드 시 기존 이미지 제거
        }));
    };

    // 이미지 제거
    const removeImage = () => {
        setFormData(prev => ({
            ...prev,
            imageFile: null,
            imagePreviewUrl: '',
            existingImageUrl: ''
        }));
    };

    // 현재 표시할 이미지 URL
    const displayImageUrl = formData.imagePreviewUrl || formData.existingImageUrl;

    // 폼 검증
    const validateForm = (): boolean => {
        if (!formData.title.trim()) {
            alert('수상 제목을 입력해주세요');
            return false;
        }
        if (!formData.awardDate) {
            alert('수상 일자를 선택해주세요');
            return false;
        }
        if (!formData.organization.trim()) {
            alert('수여 기관을 입력해주세요');
            return false;
        }
        if (!formData.recipient.trim()) {
            alert('수상자를 입력해주세요');
            return false;
        }
        return true;
    };

    // 수정 핸들러
    const handleUpdate = useCallback(async () => {
        if (!validateForm()) return;

        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');

            if (!token) {
                alert('로그인이 필요합니다');
                router.push('/login');
                return;
            }

            let imageUrl = formData.existingImageUrl; // 기존 이미지 URL 유지

            // 새 이미지가 있으면 업로드
            if (formData.imageFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.imageFile);
                uploadFormData.append('domain', 'awards');

                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadFormData
                });

                if (!uploadResponse.ok) {
                    throw new Error('이미지 업로드 실패');
                }

                const uploadResult = await uploadResponse.json();
                imageUrl = uploadResult.file.url;
            }

            // 수상 내역 수정
            const response = await fetch(`/api/award/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: formData.title,
                    awardDate: formData.awardDate,
                    organization: formData.organization,
                    recipient: formData.recipient,
                    imageUrl,
                    publishStatus: formData.publishStatus
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '수정 실패');
            }

            alert('수상 내역이 수정되었습니다');
            router.push('/news');
        } catch (err) {
            console.error('Update error:', err);
            alert(err instanceof Error ? err.message : '수정 중 오류가 발생했습니다');
        } finally {
            setIsLoading(false);
        }
    }, [formData, id, router]);

    if (isFetching) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-text-description text-16">수상 내역 정보를 불러오는 중...</div>
            </div>
        );
    }

    return (
        <>
            <header>
                <HeroBackground 
                    title="소식 및 자료"
                    description="최신 공지사항, 언론보도, 연구자료를 확인하세요"
                />
                <section>
                    <p className='section-title-en'>AWARD</p>
                    <h1 className='section-title-ko'>수상 내역 수정</h1>
                    <p className='section-description'>수상 내역을 수정하세요</p>
                </section>
            </header>

            <main className="form-section mt-[25px]">
                <h1>수상 정보 수정</h1>

                {/* 수상 제목 */}
                <section>
                    <label className="form-label">수상 제목 *</label>
                    <InputField
                        placeholder="예: 2024년 대한금속재료학회 우수논문상"
                        value={formData.title}
                        onChange={(e) => updateField('title', e.target.value)}
                    />
                </section>

                {/* 수상일 / 수여기관 */}
                <div className='flex gap-[25px]'>
                    <section className='flex-1'>
                        <label className="form-label">수상 일자 *</label>
                        <DatePickerPopover
                            selected={formData.awardDate ? new Date(formData.awardDate) : undefined}
                            onSelect={(date) => {
                                updateField('awardDate', date ? format(date, 'yyyy-MM-dd') : '');
                            }}
                        />
                    </section>
                    <section className='flex-1'>
                        <label className="form-label">수여 기관 *</label>
                        <InputField
                            placeholder="예: 대한금속재료학회"
                            value={formData.organization}
                            onChange={(e) => updateField('organization', e.target.value)}
                        />
                    </section>
                </div>

                {/* 수상자 */}
                <section>
                    <label className="form-label">수상자 *</label>
                    <InputField
                        placeholder="예: 홍길동, 김철수"
                        value={formData.recipient}
                        onChange={(e) => updateField('recipient', e.target.value)}
                    />
                </section>

                {/* 이미지 업로드 - Activity 스타일 */}
                <section>
                    <label className="form-label">상장/수상 이미지</label>
                    
                    {/* 드롭존 */}
                    <div
                        id="drop-zone"
                        className={`relative flex flex-col items-center justify-center border border-dashed border-[#DDDDDD] rounded-[9px] py-6`}
                        onDragEnter={onDragEnter}
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDragDrop}
                    >
                        {/* 드래그 오버레이 */}
                        <div className={`${isDragging ? 'absolute inset-0 bg-[#DDDDDD]/80' : 'hidden'}`}></div>

                        <input
                            ref={inputRef}
                            type="file"
                            accept=".jpeg, .jpg, .png"
                            onChange={onFileChange}
                            className="hidden"
                        />

                        {/* 아이콘 */}
                        <div className="w-[65.3px] h-[47.5px] mb-[5px]">
                            <svg xmlns="http://www.w3.org/2000/svg" className="object-cover" viewBox="0 0 66 48" fill="none">
                                <path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="#979797"/>
                            </svg>
                        </div>

                        <p className="text-[14px] text-[#737373] mb-1">이미지를 드래그하거나 클릭하여 업로드하세요</p>
                        <p className="text-[12px] text-[#AAAAAA]">JPG, PNG 형식 / 최대 {MAX_SIZE_MB}MB</p>

                        <Button status="create" onClick={openFileDialog} className="mt-4 px-4 py-2 bg-[#F5F5F5] rounded-[5px] text-[14px] text-[#737373] hover:bg-[#EEEEEE]">
                            파일 선택
                        </Button>
                    </div>

                    {/* 이미지 미리보기 */}
                    {displayImageUrl && (
                        <div className="mt-4 flex items-center justify-between border rounded-[10px] border-[#DDDDDD] py-2 px-3">
                            <div className="flex gap-3 items-center">
                                <div className="relative aspect-square w-[100px]">
                                    <Image
                                        src={displayImageUrl}
                                        alt={formData.imageFile?.name || '수상 이미지'}
                                        fill
                                        className="object-cover rounded-[5px]"
                                        unoptimized
                                    />
                                </div>

                                <div>
                                    <p className="text-[14px] font-medium">
                                        {formData.imageFile?.name || (formData.existingImageUrl ? '기존 이미지' : '수상 이미지')}
                                    </p>
                                    {formData.imageFile && <p className="text-[12px] text-[#737373]">{(formData.imageFile.size / 1024 / 1024).toFixed(1)}MB</p>}
                                </div>
                            </div>

                            <button
                                onClick={removeImage}
                                className="text-[#979797] hover:text-[#737373] transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 6L6 18M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>
                    )}
                </section>
            </main>

            <footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
                <Button 
                    status="cancle"
                    onClick={() => router.push('/news')}
                    disabled={isLoading}
                    className="hover:bg-[#DDDDDD]/12 transition-colors px-[30px] py-[12px]"
                >
                    취소
                </Button>
                <Button 
                    status="create"
                    onClick={handleUpdate}
                    disabled={isLoading}
                    className='px-[30px] py-[12px]'
                >
                    {isLoading ? '수정 중...' : '수정 완료'}
                </Button>
            </footer>
        </>
    );
}
