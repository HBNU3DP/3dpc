'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from '@/widgets/hero-background';
import Button from '@/shared/ui/button';
import Image from 'next/image';
import type { Activity } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

export default function ActivityDetailPage() {
	const router = useRouter();
	const params = useParams();
	const id = params.id as string;

	const [activity, setActivity] = useState<Activity | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isAdmin, setIsAdmin] = useState(false);
	const [currentSlide, setCurrentSlide] = useState(0);

	// 관리자 권한 확인
	useEffect(() => {
		const token = localStorage.getItem('token');
		if (token) {
			const decoded = decodeToken(token);
			if (decoded) {
				setIsAdmin(decoded.role === 'admin');
			}
		}
	}, []);

	// 활동 데이터 가져오기
	useEffect(() => {
		const fetchActivity = async () => {
			try {
				setIsLoading(true);
				const response = await fetch(`/api/activity/${id}`);

				if (!response.ok) {
					throw new Error('Failed to fetch activity');
				}

				const result = await response.json();
				setActivity(result.data);
			} catch (err) {
				console.error('Error fetching activity:', err);
				setError(err instanceof Error ? err.message : 'Unknown error');
			} finally {
				setIsLoading(false);
			}
		};

		if (id) {
			fetchActivity();
		}
	}, [id]);

	// 삭제 핸들러
	const handleDelete = async () => {
		if (!confirm('정말 삭제하시겠습니까?')) return;

		try {
			const token = localStorage.getItem('token');
			if (!token) {
				alert('로그인이 필요합니다');
				return;
			}

			const response = await fetch(`/api/activity/${id}`, {
				method: 'DELETE',
				headers: {
					'Authorization': `Bearer ${token}`
				}
			});

			if (!response.ok) {
				throw new Error('Failed to delete activity');
			}

			alert('삭제되었습니다');
			router.push('/news');
		} catch (err) {
			console.error('Delete error:', err);
			alert('삭제 중 오류가 발생했습니다');
		}
	};

	// 모든 이미지 배열 (메인 + 추가 이미지)
	const allImages = activity
		? [activity.mainImageUrl, ...(activity.additionalImages || [])].filter(Boolean)
		: [];

	const handlePrevSlide = () => {
		setCurrentSlide((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
	};

	const handleNextSlide = () => {
		setCurrentSlide((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="w-full max-w-4xl mx-auto px-4 py-8 animate-pulse">
					<div className="h-10 w-3/4 bg-gray-200 rounded mb-6"></div>
					<div className="h-6 w-1/2 bg-gray-200 rounded mb-4"></div>
					<div className="aspect-video bg-gray-200 rounded mb-6"></div>
					<div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
					<div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
				</div>
			</div>
		);
	}

	if (error || !activity) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-red-500 text-16">활동 정보를 찾을 수 없습니다</div>
			</div>
		);
	}

	return (
		<>
			<header>
				<HeroBackground
					title="연구실 활동"
					description="사업단의 다양한 활동을 확인하세요"
				/>
			</header>

			<main className="max-w-4xl mx-auto mt-14 mb-20 px-4">
				{/* 상태 뱃지 */}
				{(activity.publishStatus === 'draft' || activity.publishStatus === 'private') && (
					<div className="flex gap-2 mb-6">
						{activity.publishStatus === 'draft' && (
							<span className="inline-flex items-center px-3 py-1.5 rounded-[4px] text-[12px] font-semibold bg-orange-500 text-white">
								임시저장
							</span>
						)}
						{activity.publishStatus === 'private' && (
							<span className="inline-flex items-center px-3 py-1.5 rounded-[4px] text-[12px] font-semibold bg-gray-500 text-white">
								비공개
							</span>
						)}
					</div>
				)}

				{/* 제목 */}
				<h1 className="text-[32px] font-bold text-[#111827] mb-6 leading-tight">{activity.title}</h1>

				{/* 메타 정보 */}
				<div className="flex items-center gap-6 text-[14px] text-[#6B7280] pb-6 mb-8 border-b-[1px] border-[#E5E7EB]">
					{activity.activityDate && (
						<div className="flex items-center gap-2">
							<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
							</svg>
							<span>{activity.activityDate}</span>
						</div>
					)}
					{activity.location && (
						<div className="flex items-center gap-2">
							<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
							</svg>
							<span>{activity.location}</span>
						</div>
					)}
					{activity.author && (
						<div className="flex items-center gap-2">
							<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
							</svg>
							<span>{activity.author}</span>
						</div>
					)}
				</div>

				{/* 이미지 슬라이더 */}
				{allImages.length > 0 && (
					<div className="relative mb-8">
						{/* 메인 이미지 */}
						<div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
							<Image
								src={allImages[currentSlide]}
								alt={`${activity.title} - 이미지 ${currentSlide + 1}`}
								fill
								className="object-contain"
								sizes="(max-width: 768px) 100vw, 896px"
								unoptimized={allImages[currentSlide]?.includes('s3.amazonaws.com')}
							/>

							{/* 이전/다음 버튼 (이미지가 2개 이상일 때만) */}
							{allImages.length > 1 && (
								<>
									<button
										onClick={handlePrevSlide}
										className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors"
									>
										<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
										</svg>
									</button>
									<button
										onClick={handleNextSlide}
										className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors"
									>
										<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
										</svg>
									</button>
								</>
							)}
						</div>

						{/* 슬라이드 인디케이터 (이미지가 2개 이상일 때만) */}
						{allImages.length > 1 && (
							<div className="flex justify-center gap-2 mt-4">
								{allImages.map((_, idx) => (
									<button
										key={idx}
										onClick={() => setCurrentSlide(idx)}
										className={`h-2 rounded-full transition-all duration-300 ${
											idx === currentSlide
												? 'bg-[#039CB9] w-6'
												: 'bg-[#039CB9]/30 w-2 hover:bg-[#039CB9]/50'
										}`}
									/>
								))}
							</div>
						)}

						{/* 썸네일 (이미지가 2개 이상일 때만) */}
						{allImages.length > 1 && (
							<div className="flex gap-2 mt-4 overflow-x-auto pb-2">
								{allImages.map((img, idx) => (
									<button
										key={idx}
										onClick={() => setCurrentSlide(idx)}
										className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
											idx === currentSlide
												? 'border-[#039CB9] ring-2 ring-[#039CB9]/30'
												: 'border-transparent hover:border-gray-300'
										}`}
									>
										<Image
											src={img}
											alt={`썸네일 ${idx + 1}`}
											fill
											className="object-cover"
											sizes="80px"
											unoptimized={img?.includes('s3.amazonaws.com')}
										/>
									</button>
								))}
							</div>
						)}
					</div>
				)}

				{/* 내용 */}
				<div className="prose prose-lg max-w-none mb-12 text-[#374151] leading-relaxed whitespace-pre-line">
					{activity.content}
				</div>

				{/* 버튼 영역 */}
				<div className="flex justify-between items-center pt-8 border-t-[1px] border-[#E5E7EB]">
					<Button
						status="cancle"
						onClick={() => router.push('/news')}
						className="hover:bg-[#DDDDDD]/12 transition-colors px-[30px] py-[12px]"
					>
						목록으로
					</Button>

					{isAdmin && (
						<div className="flex gap-3">
							<Button
								status="create"
								onClick={() => router.push(`/news/activity/${id}`)}
								className="px-[30px] py-[12px]"
							>
								수정
							</Button>
							<Button
								status="cancle"
								onClick={handleDelete}
								className="hover:bg-[#DDDDDD]/12 transition-colors px-[30px] py-[12px]"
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

