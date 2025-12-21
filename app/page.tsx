'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PartnersLogoSlider } from '@/shared/ui/partners-logo-slider';
import { getCategoryLabel, getCategoryColor } from '@/shared/lib/category-mapper';
import { ActivityCard } from '@/widgets/home/activity-card';
import { FlipCard } from '@/widgets/home/technology-card';
import { InstanceSlider } from '@/widgets/home/instance-slider';
import { Container } from '@/shared/ui/container';
import { EquipmentCountWidget } from '@/widgets/equipment/equipment-count';
import type { Notice } from '@/types';



export default function Home() {
    const router = useRouter();
	const [notices, setNotices] = useState<Notice[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchNotices = async () => {
			try {
				const response = await fetch('/api/notices');
				const result = await response.json();
				if (result.success) {
					const sortedNotices = (result.data || [])
						.filter((notice: Notice) => notice.publishStatus === 'published')
						.sort((a: Notice, b: Notice) => {
							const dateA = new Date(a.publishedAt || a.createdAt).getTime();
							const dateB = new Date(b.publishedAt || b.createdAt).getTime();
							return dateB - dateA;
						})
						.slice(0, 3);
					setNotices(sortedNotices);
				}
			} catch (err) {
				console.error('Error fetching notices:', err);
			} finally {
				setIsLoading(false);
			}
		};

		fetchNotices();
	}, []);
	return (
		<>
			{/* MARK: - 전체 컨테이너 */}
			<div className='flex flex-col gap-10 lg:gap-14 2xl:gap-18'>
				{/* MARK: - Hero */}
				<div className='relative full-bleed'>
					{/* MARK: - 비디오 */}
					<div className='full-bleed'>
						<video 
							src='/video/3dprintinglab.mp4'
							autoPlay
							loop
							muted
							playsInline
							preload='metadata'
							className='block w-full h-[50svh] md:h-[70svh] lg:h-[100svh] object-cover w-[100vw]'
						/>
					</div>


					{/* MARK: - 비네트 */}
					<div className='absolute inset-0 vignette-overlay' />

					{/* MARK: - 텍스트 */}
					<div className='absolute inset-0 z-10 text-white flex flex-col items-start justify-center text-start md:gap-1 lg:gap-5'>
						<Container className='text-12 md:text-[15px] text-white text-default'>
							<p>국립한밭대학교 스마트 3D프린팅 연구소</p>
							<h1 className='text-extrabold text-30 md:text-45 leading-tight'>4차 산업혁명을 선도하는<br/>적층제조 기술 전문 기관</h1>
							<p>미래 제조 기술의 혁신을 국립한밭대학교 스마트 3D프린팅 연구소가 함께합니다</p>
						</Container>
					</div>
				</div>
				

				{/* MARK: - 연구실 활동 게시판 */}
				<div>
					<div className='flex flex-col items-start mb-1 lg:mb-3'>
						<span className='section-title-en'>ACTIVITIES</span>
						<h1 className='section-title-ko'>연구실 활동</h1>
						<p className='section-description'>연구실의 다양한 활동 사진을 공유하고 소통하는 공간입니다.</p>
					</div>
					<ActivityCard direction="left"/>
				</div>

				{/* MARK: - 핵심 기술 섹션 */}
				<div className='flex flex-col-reverse md:flex-row gap-8 lg:gap-16 items-start'>
					{/* MARK: - 기술 카테고리 카드 */}
					<div className='flex-2 grid grid-cols-1 md:grid-cols-2 gap-3 w-full'>
						<FlipCard 
							id="metal-3d"
							title="금속 3D프린팅"
							category="금속 3D프린팅"
							description="금속 소재를 이용한 고정밀 3D프린팅으로 항공우주, 자동차 부품 제작에 활용됩니다."
							image="/tech/metal-3d.png"
							icon="/tech/icons/metal-3d.svg"
						/>
						<FlipCard 
							id="polymer-3d"
							title="폴리머 3D프린팅"
							category="Polymer 3D Printing"
							description="다양한 폴리머 소재를 활용한 3D프린팅 기술로 프로토타입부터 최종 제품까지 제작 가능합니다."
							image="/tech/polymer-3d.png"
							icon="/tech/icons/polymer-3d.svg"
						/>
						<FlipCard 
							id="new-tech"
							title="신기술 연구"
							category="신기술 연구"
							description="차세대 3D프린팅 기술 연구개발을 통해 미래 제조업의 혁신을 이끌어갑니다."
							image="/tech/new-tech.png"
							icon="/tech/icons/new-tech.svg"
						/>

						<FlipCard 
								id="new-tech"
								title="설계/해석"
								category="설계/해석"
								description="차세대 3D프린팅 기술 연구개발을 통해 미래 제조업의 혁신을 이끌어갑니다."
								image="/tech/new-tech.png"
								icon="/tech/icons/design.svg"
						/>
					</div>

					<div className='flex-1 flex flex-col pt-13 items-start justify-start text-center'>
						<span className='section-title-en'>Core Technologies</span>
						<h1 className='section-title-ko'>핵심 기술</h1>
						<p className='section-description'>첨단 적층 제조 기술로 미래를 만들어갑니다.</p>
					</div>
				</div>

				{/* MARK: - 대표 성공 사례*/}
				<div>
					<span className='section-title-en'>INSTANCE</span>
					<h1 className='section-title-ko'>대표 성공 사례</h1>
					<p className='section-description'>산학협력을 통한 혁신적인 프로젝트 성과</p>
					<div><InstanceSlider speed={40}/></div>
				</div>


				{/* MARK: - 성과 지표*/}
				<div className='flex flex-col items-center'>
					<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>ACHIEVEMENT</span>
					<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default'>숫자로 보는 성과</h1>
					<p className='text-text-description text-light mb-13 text-18 lg:text-20 xl:text-22'>지속적인 성장과 혁신의 결과</p>
					<EquipmentCountWidget />

				</div>

				{/* MARK: - 뉴스 */}
				<div className='flex-1 flex-col mb-12'>
					<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>NEWS</span>
					<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default mb-4'>공지사항</h1>

					<div className='flex justify-end items-center mb-6'>
						<a href='/news' className='flex items-center gap-1 cursor-pointer hover:opacity-70 transition-opacity'>
							<p className='font-[400] text-[#9F9F9F] text-[15px]'>전체보기</p>
							<div className='aspect-square max-w-[18px]'>
								<svg xmlns="http://www.w3.org/2000/svg" className="w-full" viewBox="0 0 18 18" fill="none">
									<path d="M6.48076 12.9598L10.8008 8.63984L6.48076 4.31984" stroke="#9F9F9F" strokeWidth="1.44" strokeLinecap="round" strokeLinejoin="round"/>
								</svg>
							</div>
						</a>
					</div>

					{isLoading ? (
						<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
							{Array.from({ length: 3 }).map((_, index) => (
								<div key={index} className="animate-pulse">
									<div className="h-6 w-3/4 bg-gray-200 rounded mb-3"></div>
									<div className="h-4 w-1/2 bg-gray-200 rounded"></div>
								</div>
							))}
						</div>
					) : notices.length === 0 ? (
						<div className="flex flex-col items-center justify-center py-10 md:py-14 lg:py-16">
							<div className="w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 mb-4 text-[#DDDDDD]">
								<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
									<path
										fill="currentColor"
										d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
									/>
								</svg>
							</div>
							<h3 className="text-text-default text-16 md:text-18 lg:text-20 text-semibold mb-1">
								등록된 공지사항이 없습니다
							</h3>
							<p className="text-text-description text-12 md:text-14 text-center">
								현재 등록된 공지사항이 없습니다.
							</p>
						</div>
					) : (
						<div className='grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-[49px]'>
							{notices.map((notice) => (
								<div
									key={notice.id}
									className='w-full aspect-[312/159] rounded-[10px] px-[15px] py-[13px] bg-white border border-[#DDDDDD] flex flex-col justify-between relative cursor-pointer hover:shadow-md transition-shadow'
                                    onClick={() => router.push(`/news/notice/${notice.id}`)}
								>
									<div className='flex justify-between items-start'>
										<div className='flex gap-2 items-center'>
											<div className={`rounded-[4px] px-[10px] py-[5px] text-[12px] font-semibold ${getCategoryColor(notice.category).bg} ${getCategoryColor(notice.category).text}`}>
												{getCategoryLabel(notice.category)}
											</div>
										</div>
										<p className='font-[400] text-[#02545E] text-[14px]'>
											{new Date(notice.publishedAt || notice.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '.').replace(/\.$/, '')}
										</p>
									</div>

									<div>
										<h1 className='text-[16px] font-semibold text-[#111827] line-clamp-1'>{notice.title}</h1>
										<div className="bg-gradient-to-r from-[#039CB9] to-[#039CB900] h-[3px] mt-1.5"/>
									</div>

									<p className='line-clamp-2 text-[#414141] font-[300] text-[11px]'>
										{notice.content?.replace(/<[^>]*>/g, '') || '내용 없음'}
									</p>

									<div className='flex items-center justify-between'>
										<div className='flex items-center gap-[2px]'>
											<div className='aspect-[14/12] max-w-[14px]'>
												<svg xmlns="http://www.w3.org/2000/svg" className="w-full" viewBox="0 0 14 12" fill="none">
													<g clipPath="url(#clip0_722_2486)">
														<path d="M6.75039 0.75C4.85664 0.75 3.34023 1.6125 2.23633 2.63906C1.13945 3.65625 0.405859 4.875 0.0589844 5.71172C-0.0183594 5.89687 -0.0183594 6.10312 0.0589844 6.28828C0.405859 7.125 1.13945 8.34375 2.23633 9.36094C3.34023 10.3875 4.85664 11.25 6.75039 11.25C8.64414 11.25 10.1605 10.3875 11.2645 9.36094C12.3613 8.34141 13.0949 7.125 13.4441 6.28828C13.5215 6.10312 13.5215 5.89687 13.4441 5.71172C13.0949 4.875 12.3613 3.65625 11.2645 2.63906C10.1605 1.6125 8.64414 0.75 6.75039 0.75ZM3.37539 6C3.37539 5.10489 3.73097 4.24645 4.36391 3.61351C4.99684 2.98058 5.85529 2.625 6.75039 2.625C7.6455 2.625 8.50394 2.98058 9.13688 3.61351C9.76981 4.24645 10.1254 5.10489 10.1254 6C10.1254 6.89511 9.76981 7.75355 9.13688 8.38649C8.50394 9.01942 7.6455 9.375 6.75039 9.375C5.85529 9.375 4.99684 9.01942 4.36391 8.38649C3.73097 7.75355 3.37539 6.89511 3.37539 6ZM6.75039 4.5C6.75039 5.32734 6.07773 6 5.25039 6C5.08398 6 4.92461 5.97187 4.77461 5.92266C4.6457 5.88047 4.4957 5.96016 4.50039 6.09609C4.50742 6.25781 4.53086 6.41953 4.57539 6.58125C4.89648 7.78125 6.13164 8.49375 7.33164 8.17266C8.53164 7.85156 9.24414 6.61641 8.92305 5.41641C8.66289 4.44375 7.80273 3.78984 6.84648 3.75C6.71055 3.74531 6.63086 3.89297 6.67305 4.02422C6.72227 4.17422 6.75039 4.33359 6.75039 4.5Z" fill="#9CA3AF"/>
													</g>
													<defs>
														<clipPath id="clip0_722_2486">
															<path d="M0 0H13.5V12H0V0Z" fill="white"/>
														</clipPath>
													</defs>
												</svg>
											</div>
											<p className='text-[#9CA3AF] font-[300] text-[12px]'>{notice.viewCount || 0}</p>
										</div>

										<button
											className='text-[#8ECED8] text-[11px] font-[300] hover:text-[#039CB9] transition-colors cursor-pointer'
										>
											자세히보기
										</button>
									</div>
								</div>
							))}
						</div>
					)}
				</div>

			</div>
			{/* MARK: -  협력사 슬라이더 */}
			<div className='full-bleed'>
				<PartnersLogoSlider speed={40} direction="left" />
			</div>
		</>
	);
	
}
