'use client';

import { useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from '@/widgets/hero-background';
import Button from '@/shared/ui/button';
import type { Equipment } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

type BadgeStyle = {
	bg: string;
	text: string;
	border?: string;
};

const BADGE_BASE = 'inline-flex items-center justify-center px-3 py-1.5 rounded-[4px] text-[12px] font-semibold';

const STATUS_COLORS: Record<Equipment['status'], BadgeStyle> = {
	운영중: { bg: 'bg-[#DCFCE7]', text: 'text-[#166534]' },
	점검중: { bg: 'bg-[#FEF9C3]', text: 'text-[#854D0E]' },
	보관중: { bg: 'bg-[#E2E8F0]', text: 'text-[#1F2937]' },
	폐기: { bg: 'bg-[#FEE2E2]', text: 'text-[#B91C1C]' },
};

const PUBLISH_BADGE: Record<'draft' | 'published' | 'private', BadgeStyle> = {
	draft: { bg: 'bg-[#FFF7ED]', text: 'text-[#9A3412]', border: 'border border-[#FDBA74]' },
	published: { bg: 'bg-[#ECFEFF]', text: 'text-[#0F766E]', border: 'border border-[#67E8F9]' },
	private: { bg: 'bg-[#F1F5F9]', text: 'text-[#334155]', border: 'border border-[#CBD5F5]' },
};

export default function EquipmentDetailPage() {
	const router = useRouter();
	const params = useParams();
	const id = params.id as string;

	const [equipment, setEquipment] = useState<Equipment | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isAdmin, setIsAdmin] = useState(false);

	useEffect(() => {
		const token = localStorage.getItem('token');
		if (token) {
			const decoded = decodeToken(token);
			if (decoded) {
				setIsAdmin(decoded.role === 'admin');
			}
		}
	}, []);

	useEffect(() => {
		const fetchEquipment = async () => {
			try {
				setIsLoading(true);
				const response = await fetch(`/api/equipment/${id}`);

				if (!response.ok) {
					throw new Error('장비 정보를 불러오지 못했습니다');
				}

				const result = await response.json();
				setEquipment(result.data as Equipment);
			} catch (err) {
				console.error('Error fetching equipment:', err);
				setError(err instanceof Error ? err.message : '오류가 발생했습니다');
			} finally {
				setIsLoading(false);
			}
		};

		if (id) {
			fetchEquipment();
		}
	}, [id]);

	const handleDelete = async () => {
		if (!confirm('정말 삭제하시겠습니까?')) return;

		try {
			const token = localStorage.getItem('token');
			if (!token) {
				alert('로그인이 필요합니다');
				return;
			}

			const response = await fetch(`/api/equipment/${id}`, {
				method: 'DELETE',
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.error || '삭제 실패');
			}

			alert('삭제되었습니다');
			router.push('/equipment');
		} catch (err) {
			console.error('Delete equipment error:', err);
			alert(err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다');
		}
	};

	const statusStyle = useMemo(() => {
		if (!equipment) {
			return null;
		}
		return STATUS_COLORS[equipment.status];
	}, [equipment]);

	const publishStyle = useMemo(() => {
		if (!equipment) {
			return null;
		}
		return PUBLISH_BADGE[equipment.publishStatus];
	}, [equipment]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="w-full max-w-5xl mx-auto px-6 py-12 animate-pulse">
					<div className="h-10 w-3/4 bg-gray-200 rounded mb-8" />
					<div className="grid gap-10 md:grid-cols-2">
						<div className="aspect-[4/3] rounded-2xl bg-gray-200" />
						<div className="space-y-4">
							<div className="h-8 w-2/3 bg-gray-200 rounded" />
							<div className="h-4 w-full bg-gray-200 rounded" />
							<div className="h-4 w-5/6 bg-gray-200 rounded" />
							<div className="h-4 w-4/6 bg-gray-200 rounded" />
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (error || !equipment) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-red-500 text-16">장비 정보를 찾을 수 없습니다</div>
			</div>
		);
	}

	return (
		<>
			<header>
				<HeroBackground
					title="장비 및 시설"
					description="최첨단 3D프린팅 장비와 연구시설로 차세대 적층제조 기술을 선도합니다"
				/>
			</header>

				<main className="max-w-[1100px] mx-auto mt-14 mb-20 px-4 md:px-0">
				<div className="grid gap-10 md:gap-14 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start">
					<section className="relative w-full overflow-hidden rounded-[20px] bg-[#F5F5F5] aspect-[3/2] sm:aspect-[4/3] md:max-w-[520px] mx-auto md:mx-0 md:justify-self-center">
						{equipment.imageUrl ? (
							<Image
									src={equipment.imageUrl}
									alt={equipment.name}
									fill
									className="object-cover"
									sizes="(max-width: 1024px) 100vw, 50vw"
									priority={false}
									unoptimized={equipment.imageUrl.includes('s3.amazonaws.com')}
								/>
						) : (
							<div className="flex h-full w-full items-center justify-center text-[#9CA3AF]">
								<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 24 24">
									<path
										fill="currentColor"
										d="M4 5h8V3H4c-1.1 0-2 .9-2 2v8h2zm0 14h8v-2H4v-3H2v3c0 1.1.9 2 2 2m16-2h-8v2h8c1.1 0 2-.9 2-2v-8h-2zM20 3h-8v2h8v3h2V5c0-1.1-.9-2-2-2M8 9H6v2h2zm0 4H6v2h2zm4-4h-2v2h2zm0 4h-2v2h2zm4-4h-2v2h2zm0 4h-2v2h2zm4-4h-2v2h2zm-8 4h-2v2h2z"
									/>
								</svg>
							</div>
						)}

						<div className="absolute top-4 left-4 flex flex-wrap gap-2">
							{publishStyle && equipment.publishStatus !== 'published' && (
								<span
									className={`${BADGE_BASE} ${publishStyle.bg} ${publishStyle.text} ${publishStyle.border ?? ''}`}
								>
									{equipment.publishStatus === 'draft' ? '임시저장' : '비공개'}
								</span>
							)}
							{statusStyle && (
								<span
									className={`${BADGE_BASE} ${statusStyle.bg} ${statusStyle.text}`}
								>
									{equipment.status}
								</span>
							)}
							<span className={`${BADGE_BASE} bg-[#1E293B] text-white`}>
								{equipment.category}
							</span>
						</div>
					</section>

					<section className="flex flex-col gap-8">
						<div>
							<h1 className="text-[32px] font-bold text-[#111827] leading-tight">{equipment.name}</h1>
							<p className="text-[18px] text-[#4B5563] mt-2 font-medium">{equipment.model}</p>
							<p className="mt-4 text-[14px] text-[#6B7280]">등록일 {new Date(equipment.createdAt).toLocaleDateString('ko-KR')}</p>
						</div>

						<div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-sm">
							<h2 className="text-[18px] font-semibold text-[#1F2937] mb-4">기본 정보</h2>
							<dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">제조사</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.manufacturer}</dd>
								</div>
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">구입 연도</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.purchaseYear}년</dd>
								</div>
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">관리 담당자</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.managerName}</dd>
								</div>
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">담당자 연락처</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.managerPhone}</dd>
								</div>
							</dl>
						</div>

						<div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-sm">
							<h2 className="text-[18px] font-semibold text-[#1F2937] mb-4">주요 사양</h2>
							<dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">기술 방식</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.specifications.technology}</dd>
								</div>
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">제작 크기</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.specifications.size}</dd>
								</div>
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">적층 두께</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.specifications.layerThickness}</dd>
								</div>
								<div>
									<dt className="text-[13px] text-[#9CA3AF]">활용 소재</dt>
									<dd className="mt-1 text-[16px] text-[#111827]">{equipment.specifications.material}</dd>
								</div>
							</dl>
						</div>
					</section>
				</div>

				{equipment.description && (
					<section className="mt-16">
						<h2 className="text-[20px] font-semibold text-[#111827] mb-4">장비 소개</h2>
						<p className="text-[16px] leading-relaxed text-[#374151] whitespace-pre-line">
							{equipment.description}
						</p>
					</section>
				)}

				{equipment.notes && (
					<section className="mt-10">
						<h2 className="text-[20px] font-semibold text-[#111827] mb-4">비고</h2>
						<p className="text-[16px] leading-relaxed text-[#4B5563] whitespace-pre-line">
							{equipment.notes}
						</p>
					</section>
				)}

				<section className="mt-16 flex flex-col gap-6 rounded-[16px] border border-[#E5E7EB] bg-[#F9FAFB] p-8">
					<h2 className="text-[18px] font-semibold text-[#1F2937]">관리 문의</h2>
					<p className="text-[15px] text-[#4B5563]">
						장비 사용 문의와 유지보수 요청은 담당자에게 직접 연락하시거나 장비 관리팀으로 문의해주세요.
					</p>
					<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
						<div className="rounded-[12px] bg-white p-5 shadow-sm">
							<p className="text-[13px] text-[#9CA3AF]">담당자</p>
							<p className="mt-1 text-[16px] font-semibold text-[#111827]">{equipment.managerName}</p>
						</div>
						<div className="rounded-[12px] bg-white p-5 shadow-sm">
							<p className="text-[13px] text-[#9CA3AF]">연락처</p>
							<p className="mt-1 text-[16px] font-semibold text-[#111827]">{equipment.managerPhone}</p>
						</div>
					</div>
				</section>

				<div className="mt-16 flex flex-col gap-4 border-t border-[#E5E7EB] pt-8 sm:flex-row sm:items-center sm:justify-between">
					<Button
						status="cancle"
						onClick={() => router.push('/equipment')}
						className="px-[30px] py-[12px] hover:bg-[#DDDDDD]/12 transition-colors"
					>
						목록으로
					</Button>

					{isAdmin && (
						<div className="flex gap-3">
							<Button
								status="create"
								onClick={() => router.push(`/equipment/edit/${id}`)}
								className="px-[30px] py-[12px]"
							>
								수정
							</Button>
							<Button
								status="cancle"
								onClick={handleDelete}
								className="px-[30px] py-[12px] hover:bg-[#DDDDDD]/12 transition-colors"
							>
								삭제
							</Button>
						</div>
					)}
				</div>
			</main>
		</>
	);
}
