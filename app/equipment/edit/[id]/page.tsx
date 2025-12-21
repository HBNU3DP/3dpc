'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from "@/widgets/hero-background";
import { EquipementForm, initialEquipmentForm, toApiPayload, validateEquipmentForm, fromApiPayload } from '@/features/equipment/types';
import Button from '@/shared/ui/button';
import { DefaultInfo } from '@/src/features/equipment/ui/default-info';
import { Specifications } from '@/src/features/equipment/ui/specific-info';
import { ImageUpload } from '@/src/features/equipment/ui/image-upload';
import { AdditionalInfo } from '@/src/features/equipment/ui/additional-info';
import { EquipmentHelper } from '@/src/widgets/equipment/equip-help';
import { EquipPreview } from '@/src/widgets/equipment/equip-preview';
import { EquipmentCountWidget } from '@/src/widgets/equipment/equipment-count';
import type { Equipment } from '@/types';

export default function EquipmentEditPage() {
	const router = useRouter();
	const params = useParams();
	const id = params.id as string;

	const [formData, setFormData] = useState<EquipementForm>(initialEquipmentForm);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// 기존 데이터 로드
	useEffect(() => {
		async function fetchEquipment() {
			try {
				const token = localStorage.getItem('token');
				const response = await fetch(`/api/equipment/${id}`, {
					headers: {
						'Authorization': `Bearer ${token}`
					}
				});

				if (!response.ok) {
					throw new Error('장비 정보를 불러올 수 없습니다');
				}

				const result = await response.json();
				if (result.success && result.data) {
					setFormData(fromApiPayload(result.data as Equipment));
				}
			} catch (err) {
				const message = err instanceof Error ? err.message : '오류가 발생했습니다';
				setError(message);
				alert(message);
				router.push('/equipment');
			}
		}

		if (id) {
			fetchEquipment();
		}
	}, [id, router]);

	const updateFormField = useCallback((field: keyof EquipementForm, value: any) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	}, []);

	const validateForm = useCallback((): boolean => {
		const errors = validateEquipmentForm(formData);
		if (errors.length > 0) {
			alert(errors.join('\n'));
			return false;
		}
		return true;
	}, [formData]);

	// 수정 저장
	const handleUpdate = useCallback(
		async () => {
			try {
				setIsLoading(true);
				setError(null);

				if (!validateForm()) {
					setIsLoading(false);
					return;
				}

				const token = localStorage.getItem('token');

				// 이미지가 새로 업로드되었으면 S3에 업로드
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

				const response = await fetch(`/api/equipment/${id}`, {
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify(payload),
				});

				if (!response.ok) {
					const errorData = await response.json();
					throw new Error(errorData.error || '수정 실패');
				}

				alert('장비 정보가 수정되었습니다');
				router.push('/equipment');
			} catch (err) {
				const message = err instanceof Error ? err.message : '오류가 발생했습니다';
				setError(message);
				alert(`오류: ${message}`);
			} finally {
				setIsLoading(false);
			}
		},
		[formData, id, router, validateForm],
	);

	return (
		<>
			<header>
				<HeroBackground
					title="장비 정보 수정"
					description="3D프린팅 장비 정보를 수정합니다."
				/>
				<div className='flex flex-col items-center my-14'>
					<p className="section-title-en">ACHIVEMENT</p>
					<h1 className="section-title-ko">장비 관리 현황</h1>
					<p className="section-description">등록된 장비들의 통계 정보를 확인하세요</p>
				</div>
			</header>

			{/* 카운트 위젯  */}
			<EquipmentCountWidget />
			
			<div className='mt-21 mb-[50px]'>
				<p className="section-title-en">MANAGEMENT</p>
				<h1 className="section-title-ko">새로운 장비 추가</h1>
				<p className="section-description">3D프린팅 장비 정보를 체계적으로 관리하세요</p>	
			</div>

			{/* 메인 콘텐츠 영역 */}
			<div className="flex gap-8 mt-[]">
				{/* 폼 영역 */}
				<div className="flex-1">
					<form className="space-y-8">
						{/* 기본 정보 */}
						<DefaultInfo formData={formData} onUpdatedField={updateFormField} />

						{/* 사양 정보 */}
						<Specifications formData={formData} onUpdatedField={updateFormField} />

						{/* 이미지 업로드 */}
						<ImageUpload formData={formData} onUpdatedField={updateFormField} />

						{/* 추가 정보 */}
						<AdditionalInfo formData={formData} onUpdatedField={updateFormField} />

						{/* 에러 메시지 */}
						{error && (
							<div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
								{error}
							</div>
						)}

						{/* 버튼 그룹 */}
						<footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
							<Button
								status="cancle"
								onClick={() => router.push('/equipment')}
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
					</form>
				</div>

				{/* 사이드바 */}
				<aside className="w-80 space-y-6">
					<EquipPreview formData={formData} />
					<EquipmentHelper />
				</aside>
			</div>
		</>
	);
}
