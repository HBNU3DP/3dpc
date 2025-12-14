'use client';

import { useEffect, useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Pagination } from '@/shared/ui/pagination';
import Button from '@/shared/ui/button';
import type { Project } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';
import { GridSkeleton } from '@/shared/ui/skeleton';

const PAGE_SIZE = 6;

export function ProjectCards() {
	const router = useRouter();
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [page, setPage] = useState(1);
	const [isAdmin, setIsAdmin] = useState(false);

	useEffect(() => {
		const updateAuthState = () => {
			const token = localStorage.getItem('token');
			if (token) {
				const decoded = decodeToken(token);
				if (decoded) {
					setIsAdmin(decoded.role === 'admin');
					return;
				}
			}
			setIsAdmin(false);
		};

		updateAuthState();
		window.addEventListener('auth:changed', updateAuthState);
		return () => window.removeEventListener('auth:changed', updateAuthState);
	}, []);

	const fetchProjects = async () => {
		try {
			setIsLoading(true);
			// 토큰이 있으면 Authorization 헤더에 포함 (권한별 필터링을 위해)
			const token = localStorage.getItem('token');
			const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

			const response = await fetch('/api/projects', { headers });
			if (!response.ok) {
				throw new Error('Failed to fetch projects');
			}
			const result = await response.json();
			setProjects(result.data || []);
		} catch (fetchError) {
			console.error('Fetch projects error:', fetchError);
			setError(fetchError instanceof Error ? fetchError.message : 'Unknown error');
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchProjects();
	}, []);

	const sortedProjects = useMemo(() => {
		return [...projects].sort((a, b) => {
			const latestA = Math.max(a.startYear ?? 0, a.endYear ?? 0);
			const latestB = Math.max(b.startYear ?? 0, b.endYear ?? 0);
			if (latestA !== latestB) {
				return latestB - latestA;
			}

			const endDiff = (b.endYear || 0) - (a.endYear || 0);
			if (endDiff !== 0) {
				return endDiff;
			}

			const createdA = new Date(a.createdAt ?? 0).getTime();
			const createdB = new Date(b.createdAt ?? 0).getTime();
			return createdB - createdA;
		});
	}, [projects]);

	const totalPages = Math.max(1, Math.ceil(sortedProjects.length / PAGE_SIZE));
	const items = useMemo(() => {
		const startIndex = (page - 1) * PAGE_SIZE;
		return sortedProjects.slice(startIndex, startIndex + PAGE_SIZE);
	}, [sortedProjects, page]);

	useEffect(() => {
		setPage(1);
	}, [sortedProjects.length]);

	const handleEdit = (projectId: string) => {
		router.push(`/introduce/project/${projectId}`);
	};

	const handleDelete = async (projectId: string) => {
		if (!confirm('정말 삭제하시겠습니까?')) {
			return;
		}

		const token = localStorage.getItem('token');
		if (!token) {
			alert('로그인이 필요합니다');
			return;
		}

		try {
			const response = await fetch(`/api/projects/${projectId}`, {
				method: 'DELETE',
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			const result = await response.json().catch(() => ({}));
			if (!response.ok) {
				throw new Error(result.error || '삭제에 실패했습니다');
			}

			alert('삭제되었습니다');
			setPage(1);
			await fetchProjects();
		} catch (deleteError) {
			const message = deleteError instanceof Error ? deleteError.message : '삭제 중 오류가 발생했습니다';
			alert(message);
		}
	};

	if (isLoading) {
		return <GridSkeleton count={PAGE_SIZE} type="card" />;
	}

	if (error) {
		return (
			<div className="flex items-center justify-center py-20">
				<div className="text-16 text-red-500">오류가 발생했습니다: {error}</div>
			</div>
		);
	}

	if (projects.length === 0) {
		return (
			<>
				<div className="flex flex-col items-center justify-center py-20 md:py-28">
					<div className="mb-6 h-24 w-24 text-[#DDDDDD] md:h-32 md:w-32">
						<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
							<path
								fill="currentColor"
								d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-7.8 20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
							/>
						</svg>
					</div>
					<h3 className="mb-2 text-18 font-semibold text-text-default md:text-20">
						등록된 프로젝트가 없습니다
					</h3>
					<p className="text-center text-14 text-text-description md:text-16">
						현재 등록된 R&D 프로젝트가 없습니다.
					</p>
				</div>
				{isAdmin && (
					<footer className="relative flex justify-center">
						<Button
							status="create"
							className="absolute right-0"
							onClick={() => router.push('/introduce/project')}
						>
							+ 프로젝트 등록
						</Button>
					</footer>
				)}
			</>
		);
	}

	return (
		<>
			<div className="grid grid-cols-1 gap-7 md:grid-cols-3">
				{items.map((project) => (
					<div key={project.id} className="card flex h-full flex-col gap-6 p-5">
						<div className="flex flex-col gap-[6px]">
							<h3 className="mt-2 text-[20px] font-[700] leading-snug text-[#0F172A] line-clamp-1">
								{project.title}
							</h3>
							<div className="h-[3px] rounded-[15px] bg-gradient-to-r from-[#039CB9] to-[#039CB900]" />
							<div className="flex gap-[8px] text-[#1A7AA4] font-[600]">
								<span>{project.fundingAgency}</span>
								<span>|</span>
								<span>
									{project.startYear}-{project.endYear}
								</span>
								{project.totalBudget && project.totalBudget !== '0' && (
									<>
										<span>|</span>
										<span>총 {project.totalBudget}원</span>
									</>
								)}
							</div>
						</div>

						{project.description && (
							<p className="line-clamp-3 text-[14px] leading-relaxed text-[#4B5563]">
								{project.description}
							</p>
						)}

						<div className="mt-auto flex flex-wrap gap-2 text-[12px] text-[#6B7280]">
							{project.totalBudget && project.totalBudget !== '0' && (
								<span className="rounded-[4px] bg-[#F8FAFC] px-2 py-1">{project.status}</span>
							)}
							{project.coreTechnologies && project.coreTechnologies.length > 0 && (
								<span className="rounded-[4px] bg-[#F1F5F9] px-2 py-1">
									핵심기술 {project.coreTechnologies.slice(0, 2).join(', ')}
									{project.coreTechnologies.length > 2 ? ' 외' : ''}
								</span>
							)}
						</div>

						{isAdmin && (
							<div className="mt-4 flex gap-2">
								<Button
									status="create"
									className="flex-1 flex items-center justify-center px-4 py-2 text-[12px]"
									onClick={(event: MouseEvent<HTMLButtonElement>) => {
										event.stopPropagation();
										handleEdit(project.id);
									}}
								>
									수정
								</Button>
								<Button
									status="cancle"
									className="flex-1 flex items-center justify-center px-4 py-2 text-[12px] hover:bg-[#9F9F9F]/10 hover:transition-colors"
									onClick={(event: MouseEvent<HTMLButtonElement>) => {
										event.stopPropagation();
										handleDelete(project.id);
									}}
								>
									삭제
								</Button>
							</div>
						)}
					</div>
				))}
			</div>

			<footer className="relative mt-10 flex justify-center">
				<Pagination page={page} totalPages={totalPages} onChange={setPage} />
				{isAdmin && (
					<Button
						status="create"
						className="absolute right-0"
						onClick={() => router.push('/introduce/project')}
					>
						+ 프로젝트 등록
					</Button>
				)}
			</footer>
		</>
	);
}
