'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Pagination } from '@/shared/ui/pagination';
import Button from '@/shared/ui/button';
import type { Application } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

const PAGE_SIZE = 9;

export function ApplicationCards() {
	const router = useRouter();
	const [applications, setApplications] = useState<Application[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [page, setPage] = useState<number>(1);
	const [hasToken, setHasToken] = useState(false);
	const [userId, setUserId] = useState<string | null>(null);
	const [isAdmin, setIsAdmin] = useState(false);

	// 토큰 확인 및 사용자 정보 추출
	useEffect(() => {
		const updateAuthState = () => {
			const token = localStorage.getItem('token');
			setHasToken(!!token);

			if (token) {
				const decoded = decodeToken(token);
				if (decoded) {
					setUserId(decoded.userId);
					setIsAdmin(decoded.role === 'admin');
				}
			} else {
				setUserId(null);
				setIsAdmin(false);
			}
		};

		updateAuthState();
		window.addEventListener('auth:changed', updateAuthState);

		return () => {
			window.removeEventListener('auth:changed', updateAuthState);
		};
	}, []);

	// 데이터 가져오기
	const fetchApplications = async () => {
		try {
			setIsLoading(true);

			// 토큰이 있으면 헤더에 포함
			const token = localStorage.getItem('token');
			const headers: HeadersInit = {};
			if (token) {
				headers['Authorization'] = `Bearer ${token}`;
			}

			const response = await fetch('/api/applications', { headers });
			const result = await response.json();

			if (result.success) {
				setApplications(result.data || []);
			} else {
				setError('데이터를 불러오는데 실패했습니다');
			}
		} catch (err) {
			setError('데이터를 불러오는데 실패했습니다');
			console.error('Fetch applications error:', err);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchApplications();
	}, []);

	// 페이지네이션
	const totalPages = Math.ceil(applications.length / PAGE_SIZE) || 1;
	const items = useMemo(() => {
		const start = (page - 1) * PAGE_SIZE;
		return applications.slice(start, start + PAGE_SIZE);
	}, [applications, page]);

	const go = (p: number) => {
		const clamped = Math.min(Math.max(1, p), totalPages);
		setPage(clamped);
	};

	// 삭제 핸들러
	const handleDelete = async (id: string) => {
		if (!confirm('정말 삭제하시겠습니까?')) {
			return;
		}

		try {
			const token = localStorage.getItem('token');
			if (!token) {
				alert('로그인이 필요합니다');
				return;
			}

			const response = await fetch(`/api/applications/${id}`, {
				method: 'DELETE',
				headers: {
					'Authorization': `Bearer ${token}`
				}
			});

			const result = await response.json();

			if (response.ok) {
				alert('삭제되었습니다');
				fetchApplications(); // 목록 새로고침
			} else {
				alert(result.error || '삭제에 실패했습니다');
			}
		} catch (err) {
			console.error('Delete error:', err);
			alert('삭제 중 오류가 발생했습니다');
		}
	};



	// 수정 페이지로 이동
	const handleEdit = (id: string) => {
		router.push(`/solution/application/${id}`);
	};

	// 수정/삭제 권한 확인
	const canEdit = (item: Application) => {
		const result = userId === item.authorId || isAdmin;
		console.log('🔍 canEdit check:', {
			userId,
			userIdType: typeof userId,
			authorId: item.authorId,
			authorIdType: typeof item.authorId,
			isAdmin,
			match: userId === item.authorId,
			result
		});
		return result;
	};

	if (isLoading) {
		return (
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
				{Array.from({ length: 9 }).map((_, index) => (
					<div key={index} className="card animate-pulse">
						<div className="relative aspect-[355/200] mb-4 bg-gray-200 rounded"></div>
						<div className="h-6 w-3/4 bg-gray-200 rounded mb-3"></div>
						<div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
						<div className="h-4 w-5/6 bg-gray-200 rounded"></div>
					</div>
				))}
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

	if (applications.length === 0) {
		return (
			<>
				<div className="flex flex-col items-center justify-center py-20 md:py-28 lg:py-32">
					<div className="w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 mb-6 text-[#DDDDDD]">
						<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
							<path
								fill="currentColor"
								d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
							/>
						</svg>
					</div>
					<h3 className="text-text-default text-18 md:text-20 lg:text-24 text-semibold mb-2">
						등록된 적용 사례가 없습니다
					</h3>
					<p className="text-text-description text-14 md:text-16 text-center">
						현재 등록된 적용 사례가 없습니다.
					</p>
				</div>

				{hasToken && (
					<footer className='flex justify-center relative'>
						<Button status="create" className='absolute right-0' onClick={() => router.push('/solution/application')}>
							<div className="vector-icon">
								<svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 24 24" fill="none">
									<path
										d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z"
										stroke="white"
										strokeWidth="1.25"
										strokeLinecap="round"
									/>
								</svg>
							</div>
							<p>글 작성</p>
						</Button>
					</footer>
				)}
			</>
		);
	}

	return (
		<div className="w-full flex flex-col gap-20">
			{/* 컨텐츠 영역 */}
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
				{items.map((item) => (
					<div key={item.id} className="overflow-hidden card w-full h-auto">
						<div className="aspect-[349/169] relative mb-4 bg-gray-100">
							<Image
								src={item.imageUrl}
								alt={item.title}
								fill
								className="rounded object-cover"
								sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
								priority={false}
								unoptimized={item.imageUrl.includes('s3.amazonaws.com')}
							/>
							{/* 배지들 */}
							<div className="absolute top-2 right-2 flex gap-1">
								{/* 임시저장 배지 */}
								{item.publishStatus === 'draft' && (
									<div className="bg-yellow-500 text-white px-2 py-1 rounded text-[12.5px] font-semibold">
										임시저장
									</div>
								)}
								{/* 비공개 배지 */}
								{item.publishStatus === 'private' && (
									<div className="bg-gray-600 text-white px-2 py-1 rounded text-[12.5px] font-semibold">
										비공개
									</div>
								)}
							</div>
						</div>

						{/* 텍스트 */}
						<div>
							<h3 className="mb-2 line-clamp-2">{item.title}</h3>
							<p className="text-[#979797] text-[17.5px] mb-3 line-clamp-2">{item.introduction}</p>
							<div className="text-[#414141] text-[13.75px] text-light">
								<span className="block">협력사: {item.partner}</span>
								<span className="block">
									기간: {item.startDate} ~ {item.endDate}
								</span>
								<div className="flex gap-1 flex-wrap mt-1">
									{item.keywords.map((keyword, idx) => (
										<span key={idx} className="px-2 py-1 bg-[#F5F5F5] rounded text-[12.5px]">
											#{keyword}
										</span>
									))}
								</div>
							</div>

							{/* 수정/삭제 버튼 */}
							{canEdit(item) && (
								<div className="flex gap-2 mt-4">
									<Button
										status="create"
										onClick={() => handleEdit(item.id)}
										className="flex-1 py-2 text-[15px] items-center justify-center"
									>
										수정
									</Button>
									<Button
										status="cancle"
										onClick={() => handleDelete(item.id)}
										className="flex-1 py-2 text-[15px] items-center justify-center"
									>
										삭제
									</Button>
								</div>
							)}
						</div>
					</div>
				))}
			</div>

			{/* 페이지네이션 + 글쓰기 버튼 */}
			<footer className="flex justify-center relative">
				<Pagination page={page} totalPages={totalPages} onChange={go} />

				{hasToken && (
					<Button status="create" className="absolute right-0" onClick={() => router.push('/solution/application')}>
						<div className="vector-icon">
							<svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 24 24" fill="none">
								<path
									d="M15.1476 5.17543L18.8452 8.83261M19.2372 3.91428L20.0861 4.76327C20.8672 5.54432 20.8672 6.81065 20.0861 7.5917L8.85031 18.8275C8.63076 19.0471 8.36311 19.2125 8.06856 19.3107L3.94902 20.6839C3.55814 20.8142 3.18627 20.4423 3.31656 20.0514L4.68974 15.9319C4.78793 15.6373 4.95335 15.3697 5.1729 15.1501L16.4087 3.91427C17.1898 3.13323 18.4561 3.13323 19.2372 3.91428Z"
									stroke="white"
									strokeWidth="1.25"
									strokeLinecap="round"
								/>
							</svg>
						</div>
						<p>글 작성</p>
					</Button>
				)}
			</footer>
		</div>
	);
}
