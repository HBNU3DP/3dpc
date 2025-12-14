'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { HeroBackground } from '@/widgets/hero-background';
import Button from '@/shared/ui/button';
import {
	ProjectFormState,
	initialProjectFormState,
	projectToApiPayload,
	projectFromApi,
} from '@/features/introduce/project/types';
import { ProjectForm } from '@/features/introduce/project/ui/project-form';
import { getValidToken, logout } from '@/shared/lib/auth-utils';
import type { Project } from '@/types';
import { LoadingOverlay } from '@/shared/ui/skeleton';

export default function ProjectEditPage() {
	const router = useRouter();
	const params = useParams();
	const id = params.id as string | undefined;

	const [formData, setFormData] = useState<ProjectFormState>(initialProjectFormState);
	const [isLoading, setIsLoading] = useState(false);
	const [isFetching, setIsFetching] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!id) {
			return;
		}

		async function fetchProject() {
			try {
				setIsFetching(true);
				const response = await fetch(`/api/projects/${id}`);

				if (!response.ok) {
					const errorData = await response.json().catch(() => ({}));
					throw new Error(errorData.error || '프로젝트 정보를 불러올 수 없습니다');
				}

				const result = await response.json();
				if (result.success && result.data) {
					setFormData(projectFromApi(result.data as Project));
				}
			} catch (fetchError) {
				const message = fetchError instanceof Error ? fetchError.message : '프로젝트 정보를 불러올 수 없습니다';
				setError(message);
				alert(message);
				router.push('/introduce');
			} finally {
				setIsFetching(false);
			}
		}

		fetchProject();
	}, [id, router]);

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

	const handleUpdate = useCallback(async () => {
		if (!id) {
			return;
		}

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
			const response = await fetch(`/api/projects/${id}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(payload),
			});

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				throw new Error(errorData.error || '프로젝트 수정에 실패했습니다');
			}

			alert('프로젝트가 수정되었습니다');
			router.push('/introduce');
		} catch (submitError) {
			const message = submitError instanceof Error ? submitError.message : '오류가 발생했습니다';
			setError(message);
			alert(`오류: ${message}`);
		} finally {
			setIsLoading(false);
		}
	}, [formData, id, router]);

	if (isFetching) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<div className="text-16 text-text-description">프로젝트 정보를 불러오는 중입니다...</div>
			</div>
		);
	}

	return (
		<>
			<header>
				<HeroBackground
					title="주요 R&D 프로젝트"
					description="등록된 프로젝트 정보를 수정합니다"
				/>
				<div className="mt-14 mb-10">
					<p className="section-title-en">MANAGEMENT</p>
					<h1 className="section-title-ko">프로젝트 정보 수정</h1>
					<p className="section-description">
						지원기관, 과제기간, 핵심 연구 내용을 최신 정보로 업데이트하세요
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
					목록으로
				</Button>
				<Button
					status="create"
					onClick={handleUpdate}
					className="px-[30px] py-[12px]"
					disabled={isLoading}
				>
					{isLoading ? '저장 중...' : '수정하기'}
				</Button>
			</footer>
		</>
	);
}
