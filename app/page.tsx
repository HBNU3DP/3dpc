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
import type { Notice, ResearchMaterial } from '@/types';



export default function Home() {
    const router = useRouter();
	const [notices, setNotices] = useState<Notice[]>([]);
	const [researchMaterials, setResearchMaterials] = useState<ResearchMaterial[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isRndLoading, setIsRndLoading] = useState(true);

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
							return dateA - dateB;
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

		const fetchResearchMaterials = async () => {
			try {
				const response = await fetch('/api/research-material');
				const result = await response.json();
				if (result.success) {
					const sortedMaterials = (result.data || [])
						.filter((material: ResearchMaterial) => material.publishStatus === 'published')
						.sort((a: ResearchMaterial, b: ResearchMaterial) => {
							const dateA = new Date(a.publishedAt || a.createdAt).getTime();
							const dateB = new Date(b.publishedAt || b.createdAt).getTime();
							return dateB - dateA;
						})
						.slice(0, 3);
					setResearchMaterials(sortedMaterials);
				}
			} catch (err) {
				console.error('Error fetching research materials:', err);
			} finally {
				setIsRndLoading(false);
			}
		};

		fetchNotices();
		fetchResearchMaterials();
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
					<div className='flex-2 grid grid-cols-2 md:grid-cols-3 gap-3 w-full'>
						<FlipCard 
							id="metal-3d"
							title="PBF"
							category="PBF"
							description="금속 소재를 이용한 고정밀 3D프린팅으로 항공우주, 자동차 부품 제작에 활용됩니다."
							image="/tech/metal-3d.png"
							icon="/tech/icons/metal-3d.svg"
						/>
						<FlipCard 
							id="polymer-3d"
							title="DED"
							category="DED"
							description="금속 분말이나 와이어를 실시간으로 녹여 적층하는 기술로, 대형 부품 제작 및 손상된 부품 보수에 탁월합니다."
							image="/tech/polymer-3d.png"
							icon="/tech/icons/polymer-3d.svg"
						/>
						<FlipCard 
							id="new-tech"
							title="PLASTIC"
							category="PLASTIC"
							description="고정밀, 고표면 품질의 프로토타입, 시제품 제작"
							image="/tech/new-tech.png"
							icon="/tech/icons/new-tech.svg"
						/>
						<FlipCard 
							id="new-tech"
							title="시험/분석"
							category="시험/분석"
							description="적층물 특성 정량 평가, 공정·소재·조건 최적화 수행"
							image="/tech/new-tech.png"
							icon="/tech/icons/analysis.svg"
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

				{/* MARK: - R&D / 공지사항 섹션 */}
				<div className='flex flex-col md:flex-row gap-8 md:gap-10 mb-12'>
					{/* MARK: - R&D 섹션 */}
					<div className='flex-1 flex flex-col'>
						<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>R&D</span>
						<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default mb-4'>연구자료</h1>

						<div className='flex justify-end items-center mb-6'>
							<a href='/news#documentation' className='flex items-center gap-1 cursor-pointer hover:opacity-70 transition-opacity'>
								<p className='font-[400] text-[#9F9F9F] text-[15px]'>전체보기</p>
								<div className='aspect-square max-w-[18px]'>
									<svg xmlns="http://www.w3.org/2000/svg" className="w-full" viewBox="0 0 18 18" fill="none">
										<path d="M6.48076 12.9598L10.8008 8.63984L6.48076 4.31984" stroke="#9F9F9F" strokeWidth="1.44" strokeLinecap="round" strokeLinejoin="round"/>
									</svg>
								</div>
							</a>
						</div>

						{isRndLoading ? (
							<div className='flex flex-col gap-4'>
								{Array.from({ length: 3 }).map((_, index) => (
									<div key={index} className="animate-pulse border border-[#E5E7EB] rounded-lg p-4">
										<div className="h-5 w-3/4 bg-gray-200 rounded mb-2"></div>
										<div className="h-4 w-1/2 bg-gray-200 rounded mb-1"></div>
										<div className="h-3 w-1/3 bg-gray-200 rounded"></div>
									</div>
								))}
							</div>
						) : researchMaterials.length === 0 ? (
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
									등록된 연구자료가 없습니다
								</h3>
								<p className="text-text-description text-12 md:text-14 text-center">
									현재 등록된 연구자료가 없습니다.
								</p>
							</div>
						) : (
							<div className='flex flex-col gap-4'>
								{researchMaterials.map((material) => (
									<div
										key={material.id}
										className='border border-[#E5E7EB] rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow'
										onClick={() => router.push('/news/document')}
									>
										<div className='flex items-start gap-3'>
											<div className='w-full aspect-[15/20] max-w-[18.75px] mt-1'>
												{material.materialType === '논문' ? (
													<svg xmlns="http://www.w3.org/2000/svg" className='w-full' viewBox="0 0 15 20" fill="none">
														<g clipPath="url(#clip0_rnd_paper)">
															<path d="M2.5 0C1.12109 0 0 1.12109 0 2.5V17.5C0 18.8789 1.12109 20 2.5 20H12.5C13.8789 20 15 18.8789 15 17.5V6.25H10C9.30859 6.25 8.75 5.69141 8.75 5V0H2.5ZM10 0V5H15L10 0ZM4.375 10H10.625C10.9688 10 11.25 10.2812 11.25 10.625C11.25 10.9688 10.9688 11.25 10.625 11.25H4.375C4.03125 11.25 3.75 10.9688 3.75 10.625C3.75 10.2812 4.03125 10 4.375 10ZM4.375 12.5H10.625C10.9688 12.5 11.25 12.7812 11.25 13.125C11.25 13.4688 10.9688 13.75 10.625 13.75H4.375C4.03125 13.75 3.75 13.4688 3.75 13.125C3.75 12.7812 4.03125 12.5 4.375 12.5ZM4.375 15H10.625C10.9688 15 11.25 15.2812 11.25 15.625C11.25 15.9688 10.9688 16.25 10.625 16.25H4.375C4.03125 16.25 3.75 15.9688 3.75 15.625C3.75 15.2812 4.03125 15 4.375 15Z" fill="#2563EB"/>
														</g>
														<defs>
															<clipPath id="clip0_rnd_paper">
																<path d="M0 0H15V20H0V0Z" fill="white"/>
															</clipPath>
														</defs>
													</svg>
												) : (
													<svg xmlns="http://www.w3.org/2000/svg" className="w-full" viewBox="0 0 20 20" fill="none">
														<g clipPath="url(#clip0_rnd_patent)">
															<path d="M8.24183 0.285165C8.00746 0.0390716 7.65589 -0.0546785 7.32777 0.0312591C6.99964 0.117197 6.74574 0.378915 6.6598 0.70704L6.04261 3.14845L3.62074 2.46485C3.29261 2.3711 2.94105 2.46485 2.70277 2.70313C2.46449 2.94142 2.37074 3.29298 2.46449 3.6211L3.14808 6.04298L0.706674 6.66407C0.378549 6.7461 0.120737 7.00392 0.0308928 7.33204C-0.0589509 7.66017 0.0387053 8.00782 0.284799 8.2422L2.08949 10L0.284799 11.7578C0.0387053 11.9922 -0.0550447 12.3438 0.0308928 12.6719C0.11683 13 0.378549 13.2539 0.706674 13.3399L3.14808 13.957L2.46449 16.3789C2.37074 16.707 2.46449 17.0586 2.70277 17.2969C2.94105 17.5352 3.29261 17.6289 3.62074 17.5352L6.04261 16.8516L6.6598 19.293C6.74183 19.6211 6.99964 19.8789 7.32777 19.9688C7.65589 20.0586 8.00355 19.9609 8.24183 19.7188L9.99964 17.9141L11.7575 19.7188C11.9957 19.9609 12.3434 20.0586 12.6715 19.9688C12.9996 19.8789 13.2535 19.6211 13.3395 19.293L13.9567 16.8516L16.3785 17.5352C16.7067 17.6289 17.0582 17.5352 17.2965 17.2969C17.5348 17.0586 17.6285 16.707 17.5348 16.3789L16.8512 13.957L19.2926 13.3399C19.6207 13.2578 19.8785 13 19.9684 12.6719C20.0582 12.3438 19.9606 11.9961 19.7184 11.7578L17.9137 10L19.7184 8.2422C19.9606 8.00392 20.0582 7.65626 19.9684 7.32813C19.8785 7.00001 19.6207 6.7461 19.2926 6.66017L16.8512 6.04298L17.5348 3.6211C17.6285 3.29298 17.5348 2.94142 17.2965 2.70313C17.0582 2.46485 16.7067 2.3711 16.3785 2.46485L13.9567 3.14845L13.3356 0.70704C13.2535 0.378915 12.9957 0.121103 12.6676 0.0312591C12.3395 -0.0585847 11.9918 0.0390716 11.7575 0.285165L9.99964 2.08985L8.24183 0.285165Z" fill="#16A34A"/>
														</g>
														<defs>
															<clipPath id="clip0_rnd_patent">
																<path d="M0 0H20V20H0V0Z" fill="white"/>
															</clipPath>
														</defs>
													</svg>
												)}
											</div>
											<div className='flex-1'>
												<div className='flex items-center gap-2 mb-1'>
													<span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${material.materialType === '논문' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
														{material.materialType}
													</span>
													<span className='text-[12px] text-[#9CA3AF]'>
														{new Date(material.publishedDate).getFullYear()}
													</span>
												</div>
												<h2 className='text-[15px] font-medium text-[#111827] line-clamp-1 mb-1'>{material.title}</h2>
												<p className='text-[13px] text-[#6B7280]'>{material.firstAuthor}</p>
												<p className='text-[12px] text-[#9CA3AF] line-clamp-1'>{material.publication}</p>
											</div>
										</div>
									</div>
								))}
							</div>
						)}
					</div>

					{/* MARK: - 공지사항 섹션 */}
					<div className='flex-1 flex flex-col'>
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
							<div className='flex flex-col gap-4'>
								{Array.from({ length: 3 }).map((_, index) => (
									<div key={index} className="animate-pulse border border-[#DDDDDD] rounded-[10px] p-4">
										<div className="h-5 w-3/4 bg-gray-200 rounded mb-2"></div>
										<div className="h-4 w-1/2 bg-gray-200 rounded mb-1"></div>
										<div className="h-3 w-full bg-gray-200 rounded"></div>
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
							<div className='flex flex-col gap-4'>
								{notices.map((notice) => (
									<div
										key={notice.id}
										className='w-full rounded-[10px] px-[15px] py-[13px] bg-white border border-[#DDDDDD] flex flex-col gap-2 cursor-pointer hover:shadow-md transition-shadow'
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

			</div>
			{/* MARK: -  협력사 슬라이더 */}
			<div className='full-bleed'>
				<PartnersLogoSlider speed={40} direction="left" />
			</div>
		</>
	);
	
}
