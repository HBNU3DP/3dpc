'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { HeroBackground } from "@/widgets/hero-background";
import { EquipementForm, initialEquipmentForm, toApiPayload, validateEquipmentForm } from '@/features/equipment/types';
import Button from '@/shared/ui/button';
import { DefaultInfo } from '@/src/features/equipment/ui/default-info';
import { Specifications } from '@/src/features/equipment/ui/specific-info';
import { ImageUpload } from '@/src/features/equipment/ui/image-upload';
import { AdditionalInfo } from '@/src/features/equipment/ui/additional-info';
import { EquipmentHelper } from '@/src/widgets/equipment/equip-help';
import { SpeedMenu } from '@/src/widgets/equipment/speed-menu';
import { EquipPreview } from '@/src/widgets/equipment/equip-preview';
import { EquipmentCountWidget } from '@/src/widgets/equipment/equipment-count';
import { LoadingOverlay } from '@/shared/ui/skeleton';

export default function EquipmentRegister() {
	const router = useRouter();

	// MARK: - 폼 상태 관리
	const [formData, setFormData] = useState<EquipementForm>(initialEquipmentForm);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// MARK: - 폼 필드 업데이트 함수
	const updateFormField = useCallback((field: keyof EquipementForm, value: any) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	}, []);

	// MARK: - 폼 검증
	const validateForm = useCallback(() => {
		const errors = validateEquipmentForm(formData);
		if (errors.length > 0) {
			alert(errors.join('\n'));
			return false;
		}
		return true;
	}, [formData]);

	// MARK: - 임시저장 함수
	const handleSaveDraft = useCallback(
		async () => {
			try {
				setIsLoading(true);
				setError(null);

				if (!validateForm()) {
					setIsLoading(false);
					return;
				}

				const token = localStorage.getItem('token');

				// 이미지가 있으면 S3에 업로드
				let imageUrl = formData.fileUrl;
				if (formData.file) {
					const uploadFormData = new FormData();
					uploadFormData.append('file', formData.file);
					uploadFormData.append('domain', 'equipment');

					const uploadResponse = await fetch('/api/upload', {
						method: 'POST',
						body: uploadFormData,
						headers: {
							Authorization: `Bearer ${token}`,
						},
					});

					if (!uploadResponse.ok) {
						const errorData = await uploadResponse.json();
						throw new Error(errorData.error || '이미지 업로드 실패');
					}

					const uploadResult = await uploadResponse.json();
					imageUrl = uploadResult.file.url;
				}

				const payload = {
					...toApiPayload({
						...formData,
						fileUrl: imageUrl,
					}),
					publishStatus: 'draft',
				};

				const response = await fetch('/api/equipment', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify(payload),
				});

				if (!response.ok) {
					const errorData = await response.json();
					throw new Error(errorData.error || '임시저장 실패');
				}

				await response.json();
				alert('임시저장되었습니다');
				router.push('/equipment');
			} catch (err) {
				const message = err instanceof Error ? err.message : '오류가 발생했습니다';
				setError(message);
				alert(`오류: ${message}`);
			} finally {
				setIsLoading(false);
			}
		},
		[formData, router, validateForm],
	);

	// MARK: - 게시 함수
	const handlePublish = useCallback(
		async () => {
			try {
				setIsLoading(true);
				setError(null);

				if (!validateForm()) {
					setIsLoading(false);
					return;
				}

				const token = localStorage.getItem('token');

				// 이미지가 있으면 S3에 업로드
				let imageUrl = formData.fileUrl;
				if (formData.file) {
					const uploadFormData = new FormData();
					uploadFormData.append('file', formData.file);
					uploadFormData.append('domain', 'equipment');

					const uploadResponse = await fetch('/api/upload', {
						method: 'POST',
						body: uploadFormData,
						headers: {
							Authorization: `Bearer ${token}`,
						},
					});

					if (!uploadResponse.ok) {
						const errorData = await uploadResponse.json();
						throw new Error(errorData.error || '이미지 업로드 실패');
					}

					const uploadResult = await uploadResponse.json();
					imageUrl = uploadResult.file.url;
				}

				const payload = {
					...toApiPayload({
						...formData,
						fileUrl: imageUrl,
					}),
					publishStatus: 'published',
				};

				const response = await fetch('/api/equipment', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify(payload),
				});

				if (!response.ok) {
					const errorData = await response.json();
					throw new Error(errorData.error || '게시 실패');
				}

				await response.json();
				alert('장비가 등록되었습니다');
				router.push('/equipment');
			} catch (err) {
				const message = err instanceof Error ? err.message : '오류가 발생했습니다';
				setError(message);
				alert(`오류: ${message}`);
			} finally {
				setIsLoading(false);
			}
		},
		[formData, router, validateForm],
	);

	return (
		<>
			{isLoading && <LoadingOverlay message="장비 정보를 등록 중입니다..." />}
			{/* MARK: - 페이지 타이틀 */}
			<header>
				<HeroBackground
					title="장비 및 시설"
					description="최첨단 3D프린팅 장비와 연구시설로 차세대 적층제조 기술을 선도합니다"
				/>
				<div className='flex flex-col items-center my-14'>
					<p className="section-title-en">ACHIVEMENT</p>
					<h1 className="section-title-ko">장비 관리 현황</h1>
					<p className="section-description">등록된 장비들의 통계 정보를 확인하세요</p>
				</div>
			</header>
			{/* 카운트 위젯  */}
			<EquipmentCountWidget />
			<div className='mt-14 mb-[50px]'>
				<p className="section-title-en">MANAGEMENT</p>
				<h1 className="section-title-ko">새로운 장비 추가</h1>
				<p className="section-description">3D프린팅 장비 정보를 체계적으로 관리하세요</p>
			</div>


			<main className='flex-1 flex gap-[31px]'>
                <section className="flex-2 flex flex-col gap-[25px]">
                    <DefaultInfo formData={formData} onUpdatedField={updateFormField} />
                    <Specifications formData={formData} onUpdatedField={updateFormField} />
                    <ImageUpload formData={formData} onUpdatedField={updateFormField} />
                    <AdditionalInfo formData={formData} onUpdatedField={updateFormField} />
					<footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
						{/* MARK: - 버튼 위젯 */}
						<Button
							status="cancle"
							onClick={() => router.push('/equipment')}
							className="hover:bg-[#DDDDDD]/12 transition-colors px-[30px] py-[12px]"
							disabled={isLoading}
						>
							취소
						</Button>
						<Button status="saveDraft" onClick={handleSaveDraft} disabled={isLoading} className="px-[30px] py-[12px]">
							{isLoading ? '처리 중...' : '임시저장'}
						</Button>
						<Button status="create" onClick={handlePublish} disabled={isLoading} className="px-[30px] py-[12px]">
							{isLoading ? '처리 중...' : '등록하기'}
						</Button>
					</footer>	
                </section>

                <section className='flex-1 flex flex-col gap-5'>
					<EquipPreview formData={formData}/>
                    <EquipmentHelper/>
                    <SpeedMenu />
                </section>
			</main>

		</>
	);
}
