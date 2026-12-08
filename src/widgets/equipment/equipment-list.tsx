'use client';

import { isStorageUrl } from '@/shared/lib/storage-url';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { KeyboardEvent, MouseEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
	compareEquipmentCategory,
	EQUIPMENT_CATEGORY_OPTIONS,
	getEquipmentCategoryLabel,
	normalizeEquipmentCategory,
} from '@/shared/lib/equipment-category';
import Button from '@/shared/ui/button';
import { Pagination } from '@/shared/ui/pagination';
import { GridSkeleton } from '@/shared/ui/skeleton';
import type { Equipment } from '@/types';

const PAGE_SIZE = 9;

// 카테고리 목록
const CATEGORIES = [{ value: 'all', label: '전체' }, ...EQUIPMENT_CATEGORY_OPTIONS] as const;

export function EquipmentList() {
	const router = useRouter();
	const [equipments, setEquipments] = useState<Equipment[]>([]);
	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);
	const [page, setPage] = useState<number>(1);
	const [isAdmin, setIsAdmin] = useState(false);
	const [userId, setUserId] = useState<string | null>(null);
	const [selectedCategory, setSelectedCategory] = useState<string>('all');

	// 토큰 확인 및 사용자 정보 추출
	useEffect(() => {
		const updateAuthState = () => {
			const userStr = localStorage.getItem('user');

			if (userStr) {
				try {
					const user = JSON.parse(userStr);
					setIsAdmin(user.role === 'admin');
					setUserId(user.userId);
				} catch {
					setIsAdmin(false);
					setUserId(null);
				}
			} else {
				setIsAdmin(false);
				setUserId(null);
			}
		};

		updateAuthState();
		window.addEventListener('auth:changed', updateAuthState);
		return () => window.removeEventListener('auth:changed', updateAuthState);
	}, []);

	// MARK: - 장비 목록 가져오기
	const fetchEquipments = async () => {
		try {
			setIsLoading(true);
			const response = await fetch('/api/equipment');

			if (!response.ok) {
				throw new Error('Failed to fetch equipment');
			}

			const result = await response.json();
			setEquipments(result.data || []);
		} catch (err) {
			console.error('Error fetching equipment:', err);
			setError(err instanceof Error ? err.message : 'Unknown error');
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchEquipments();
	}, []);

	// 권한에 따른 장비 필터링
	const visibleEquipments = useMemo(() => {
		return equipments.filter((equipment) => {
			// 임시저장 - 작성자 본인만
			if (equipment.publishStatus === 'draft') {
				return equipment.authorId === userId;
			}

			// 비공개 - 관리자(로그인한 사용자)만
			if (equipment.publishStatus === 'private') {
				return isAdmin;
			}

			// 공개 - 모두
			return true;
		});
	}, [equipments, isAdmin, userId]);

	// 카테고리 필터링된 장비 목록
	const filteredEquipments = useMemo(() => {
		const normalizedSelectedCategory = normalizeEquipmentCategory(selectedCategory);
		const categoryFiltered =
			selectedCategory === 'all'
				? visibleEquipments
				: visibleEquipments.filter((eq) => normalizeEquipmentCategory(eq.category) === normalizedSelectedCategory);

		return [...categoryFiltered].sort((a, b) => {
			const categoryDiff = compareEquipmentCategory(a.category, b.category);
			if (categoryDiff !== 0) {
				return categoryDiff;
			}
			return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
		});
	}, [visibleEquipments, selectedCategory]);

	// 페이지네이션 계산
	const totalPages = Math.ceil(filteredEquipments.length / PAGE_SIZE);
	const paginatedEquipments = useMemo(() => {
		const startIndex = (page - 1) * PAGE_SIZE;
		return filteredEquipments.slice(startIndex, startIndex + PAGE_SIZE);
	}, [filteredEquipments, page]);

	// 카테고리 변경 시 페이지 리셋
	useEffect(() => {
		setPage(1);
	}, [selectedCategory]);

	// 권한 확인
	const canEdit = () => {
		return isAdmin;
	};

	const openDetail = (id: string) => {
		router.push(`/equipment/${id}`);
	};

	const handleCardKeyDown = (event: KeyboardEvent<HTMLDivElement>, id: string) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			openDetail(id);
		}
	};

	// 수정 핸들러
	const handleEdit = (id: string) => {
		router.push(`/equipment/edit/${id}`);
	};

	// 삭제 핸들러
	const handleDelete = async (id: string) => {
		if (!confirm('정말 삭제하시겠습니까?')) return;

		try {
			const response = await fetch(`/api/equipment/${id}`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.error || '삭제 실패');
			}

			alert('삭제되었습니다');
			fetchEquipments();
		} catch (err) {
			const message = err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다';
			alert(message);
		}
	};

	// MARK: - 장비 목록 렌더링
	return (
		<div className="w-full flex flex-col gap-20">
			{/* MARK: - 카테고리 필터 버튼 */}
			{!isLoading && !error && equipments.length > 0 && (
				<div className="flex gap-3 justify-center flex-wrap">
					{CATEGORIES.map((category) => (
						<button
							type="button"
							key={category.value}
							onClick={() => setSelectedCategory(category.value)}
							className={`px-6 py-2.5 rounded-[10px] text-14 font-medium transition-all ${
								selectedCategory === category.value
									? 'bg-text-point text-white'
									: 'bg-white text-text-description border border-border hover:border-text-point hover:text-text-point'
							}`}
						>
							{category.label}
						</button>
					))}
				</div>
			)}
			{/* MARK: - 로딩 상태 */}
			{isLoading && <GridSkeleton count={9} type="equipment" />}

			{/* MARK: - 에러 상태 */}
			{!isLoading && error && (
				<div className="flex items-center justify-center py-20">
					<div className="text-red-500 text-16">오류가 발생했습니다: {error}</div>
				</div>
			)}

			{/* MARK: - 빈 상태 (장비 없음) */}
			{!isLoading && !error && equipments.length === 0 && (
				<>
					<div className="flex flex-col items-center justify-center py-20 md:py-28">
						{/* 아이콘 */}
						<div className="w-24 h-24 md:w-32 md:h-32 mb-6 text-[#DDDDDD]">
							<svg
								aria-hidden="true"
								xmlns="http://www.w3.org/2000/svg"
								width="100%"
								height="100%"
								viewBox="0 0 512 512"
							>
								<path
									fill="currentColor"
									d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
								/>
							</svg>
						</div>

						{/* 메시지 */}
						<h3 className="text-text-default text-18 md:text-20 text-semibold mb-2">등록된 장비가 없습니다</h3>
						<p className="text-text-description text-14 md:text-16 text-center">
							현재 등록된 장비가 없습니다. 관리자에게 문의하세요.
						</p>
					</div>

					{/* 빈 상태에서도 장비 추가 버튼 표시 */}
					{canEdit() && (
						<footer className="flex justify-center relative">
							<Button status="create" className="absolute right-0" onClick={() => router.push('/equipment/register')}>
								+ 장비 추가
							</Button>
						</footer>
					)}
				</>
			)}

			{/* MARK: - 필터링된 결과 없음 */}
			{!isLoading && !error && equipments.length > 0 && filteredEquipments.length === 0 && (
				<div className="flex flex-col items-center justify-center py-20">
					<p className="text-text-description text-16">선택한 카테고리에 해당하는 장비가 없습니다.</p>
				</div>
			)}

			{/* MARK: - 장비 목록 그리드 */}
			{!isLoading && !error && filteredEquipments.length > 0 && (
				<>
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
						{paginatedEquipments.map((equipment) => (
							<div
								key={equipment.id}
								className="card overflow-hidden cursor-pointer transition hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
								role="button"
								tabIndex={0}
								onClick={() => openDetail(equipment.id)}
								onKeyDown={(event) => handleCardKeyDown(event, equipment.id)}
								aria-label={`${equipment.name} 상세 정보 보기`}
							>
								<div className="relative aspect-[4/3] mb-4 bg-white rounded overflow-hidden border border-[#EFEFEF]">
									{equipment.imageUrl ? (
										<Image
											src={equipment.imageUrl}
											alt={equipment.name}
											fill
											className="object-contain"
											sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
											priority={false}
											unoptimized={isStorageUrl(equipment.imageUrl)}
										/>
									) : (
										<div className="w-full h-full flex items-center justify-center text-gray-300">
											<svg
												aria-hidden="true"
												xmlns="http://www.w3.org/2000/svg"
												width="64"
												height="64"
												viewBox="0 0 24 24"
											>
												<path
													fill="currentColor"
													d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2M8.5 13.5l2.5 3.01L14.5 12l4.5 6H5z"
												/>
											</svg>
										</div>
									)}

									{/* 상태 뱃지 */}
									<div className="absolute top-2 right-2 flex gap-2">
										{/* 게시 상태 배지 (임시저장/비공개만 표시) */}
										{equipment.publishStatus === 'draft' && (
											<span className="inline-block px-2 py-1 rounded text-[10px] font-semibold bg-orange-500 text-white">
												임시저장
											</span>
										)}

										{/* 장비 상태 배지 */}
										<span
											className={`inline-block px-2 py-1 rounded text-[10px] font-semibold ${
												equipment.status === '운영중'
													? 'bg-green-500 text-white'
													: equipment.status === '점검중'
														? 'bg-yellow-500 text-white'
														: 'bg-gray-500 text-white'
											}`}
										>
											{equipment.status}
										</span>
									</div>
								</div>

								{/* 장비 정보 */}
								<div>
									<h3 className="mb-2 line-clamp-2">{equipment.name}</h3>
									<p className="text-[#979797] text-[14px] mb-1">{equipment.model}</p>
									<p className="text-[#414141] text-[11px]">{equipment.manufacturer}</p>
									<p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-[#6B7280]">
										{equipment.description || equipment.specifications?.technology || '장비 상세 설명을 준비 중입니다.'}
									</p>

									{/* 카테고리 */}
									<div className="mt-2">
										<span className="px-2 py-1 bg-[#F5F5F5] rounded text-[10px]">
											{getEquipmentCategoryLabel(equipment.category)}
										</span>
									</div>

									{/* 수정/삭제 버튼 */}
									{canEdit() && (
										<div className="flex justify-between gap-2 mt-4">
											<Button
												status="create"
												onClick={(event: MouseEvent<HTMLButtonElement>) => {
													event.stopPropagation();
													handleEdit(equipment.id);
												}}
												className="flex-1 px-4 py-2 text-[12px] items-center justify-center"
											>
												수정
											</Button>
											<Button
												status="cancle"
												onClick={(event: MouseEvent<HTMLButtonElement>) => {
													event.stopPropagation();
													handleDelete(equipment.id);
												}}
												className="flex-1 px-4 py-2 text-[12px] items-center justify-center"
											>
												삭제
											</Button>
										</div>
									)}
								</div>
							</div>
						))}
					</div>

					{/* 페이지네이션 + 장비 추가 버튼 */}
					<footer className="flex justify-center relative">
						<Pagination page={page} totalPages={totalPages} onChange={setPage} />

						{canEdit() && (
							<Button status="create" className="absolute right-0" onClick={() => router.push('/equipment/register')}>
								+ 장비 추가
							</Button>
						)}
					</footer>
				</>
			)}
		</div>
	);
}
