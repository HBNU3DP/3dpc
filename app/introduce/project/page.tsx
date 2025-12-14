'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HeroBackground } from '@/widgets/hero-background';
import Button from '@/shared/ui/button';
import {
	ProjectFormState,
	initialProjectFormState,
	projectToApiPayload,
} from '@/features/introduce/project/types';
import { ProjectForm } from '@/features/introduce/project/ui/project-form';
import { getValidToken, logout } from '@/shared/lib/auth-utils';
import { LoadingOverlay } from '@/shared/ui/skeleton';

export default function ProjectRegisterPage() {
	const router = useRouter();
	const [formData, setFormData] = useState<ProjectFormState>(initialProjectFormState);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const updateFormField = useCallback((field: keyof ProjectFormState, value: any) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	}, []);

	const validateForm = () => {
		if (!formData.title.trim()) {
			alert('과제명을 입력해주세요');
			return false;
		}
		if (!formData.fundingAgency.trim()) {
			alert('지원기관을 입력해주세요');
			return false;
		}
		if (!formData.startYear || !formData.endYear) {
			alert('과제 기간(시작/종료 연도)을 선택해주세요');
			return false;
		}

		const startYear = Number.parseInt(formData.startYear, 10);
		const endYear = Number.parseInt(formData.endYear, 10);
		if (!Number.isFinite(startYear) || !Number.isFinite(endYear)) {
			alert('과제 기간이 올바르지 않습니다');
			return false;
		}
		if (startYear > endYear) {
			alert('과제 시작 연도는 종료 연도보다 이전이어야 합니다');
			return false;
		}

		return true;
	};

	const handleSubmit = useCallback(async () => {
		try {
			if (!validateForm()) {
				return;
			}

			setIsLoading(true);
			setError(null);

			const token = getValidToken();
			if (!token) {
				alert('로그인이 필요합니다. 토큰이 만료되었거나 존재하지 않습니다.');
				logout('/admin/login');
				return;
			}

			const payload = projectToApiPayload(formData);

			const response = await fetch('/api/projects', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(payload),
			});

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				throw new Error(errorData.error || '프로젝트 등록에 실패했습니다');
			}

			alert('프로젝트가 등록되었습니다');
			router.push('/introduce');
		} catch (submitError) {
			const message = submitError instanceof Error ? submitError.message : '오류가 발생했습니다';
			setError(message);
			alert(`오류: ${message}`);
		} finally {
			setIsLoading(false);
		}
	}, [formData, router]);

	return (
		<>
			{isLoading && <LoadingOverlay message="프로젝트를 등록 중입니다..." />}
			<header>
				<HeroBackground
					title="주요 R&D 프로젝트"
					description="핵심 기술 개발 및 산학 협력 과제 정보를 등록합니다"
				/>
				<div className="mt-14 mb-10">
					<p className="section-title-en">MANAGEMENT</p>
					<h1 className="section-title-ko">주요 R&D 프로젝트 등록</h1>
					<p className="section-description">
						지원기관과 과제 기간을 포함해 프로젝트 정보를 입력하세요
					</p>
				</div>
			</header>

			<ProjectForm formData={formData} onUpdatedField={updateFormField} />

			{error && (
				<div className="mt-6 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
					{error}
				</div>
			)}

			<footer className="mb-[85px] mt-[25px] flex justify-end gap-[26px]">
				<Button
					status="cancle"
					onClick={() => router.push('/introduce')}
					className="px-[30px] py-[12px] transition-colors hover:bg-[#DDDDDD]/12"
					disabled={isLoading}
				>
					취소
				</Button>
				<Button
					status="create"
					onClick={handleSubmit}
					className="px-[30px] py-[12px]"
					disabled={isLoading}
				>
					{isLoading ? '등록 중...' : '등록하기'}
				</Button>
			</footer>
		</>
	);
}
