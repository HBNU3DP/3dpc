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
import type { Notice, Project } from '@/types';



export default function Home() {
    const router = useRouter();
	const [notices, setNotices] = useState<Notice[]>([]);
	const [projects, setProjects] = useState<Project[]>([]);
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

		const fetchProjects = async () => {
			try {
				const response = await fetch('/api/projects');
				const result = await response.json();
				if (result.success) {
					const sortedProjects = (result.data || [])
						.filter((project: Project) => !project.publishStatus || project.publishStatus === 'published')
						.sort((a: Project, b: Project) => b.startYear - a.startYear)
						.slice(0, 3);
					setProjects(sortedProjects);
				}
			} catch (err) {
				console.error('Error fetching projects:', err);
			} finally {
				setIsRndLoading(false);
			}
		};

		fetchNotices();
		fetchProjects();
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
							src='/3dprinting_v2.mp4'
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
				<div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
					{/* Row 1 */}
					<FlipCard
						id="metal-3d"
						title="PBF"
						category="PBF"
						description="금속 분말 기반 적층 제조 기술로 고정밀·고품질 부품을 제작합니다. 항공·의료·금형 분야의 복잡 형상 제작에 최적화된 솔루션을 제공합니다."
						image="/figma/3dp-homepage-update/tech-pbf.png"
						icon="/tech/icons/metal-3d.svg"
					/>
					<FlipCard
						id="polymer-3d"
						title="DED"
						category="DED"
						description="레이저 기반 직접 에너지 적층 기술로 대형 부품 제작 및 손상 부품 보수에 활용됩니다. 고기능 금속 적층과 공정 최적화 기술을 제공합니다."
						image="/figma/3dp-homepage-update/tech-ded.png"
						icon="/tech/icons/polymer-3d.svg"
					/>
					<div className='order-first md:order-none flex flex-col justify-center items-start md:px-4'>
						<span className='section-title-en'>Core Technologies</span>
						<h1 className='section-title-ko'>핵심 기술</h1>
						<p className='section-description'>첨단 적층 제조 기술로 미래를 만들어갑니다.</p>
					</div>

					{/* Row 2 */}
					<FlipCard
						id="plastic-tech"
						title="PLASTIC"
						category="PLASTIC"
						description="FDM·SLA·SLS 기반의 플라스틱 적층 제조 기술로 시제품 제작부터 기능성 부품 생산까지 지원합니다. 다양한 소재와 고품질 출력 환경을 제공합니다."
						image="/figma/3dp-homepage-update/tech-sla.png"
						icon="/tech/icons/new-tech.svg"
					/>
					<FlipCard
						id="analysis-tech"
						title="시험·분석"
						category="시험·분석"
						description="적층 제조 부품의 품질 확보를 위한 기계적 특성 평가 및 미세조직 분석을 수행합니다. 인장시험, 경도시험, 치수·결함 분석 데이터를 제공합니다."
						image="/figma/3dp-homepage-update/tech-analysis.png"
						icon="/tech/icons/analysis.svg"
					/>
					<FlipCard
						id="design-tech"
						title="설계·해석"
						category="설계/해석"
						description="적층 제조에 최적화된 설계와 공정 해석을 수행합니다. 열변형·잔류응력·유동 해석 기반의 공정 최적화를 지원하며 시제품부터 양산 단계까지 엔지니어링 솔루션을 제공합니다."
						image="/figma/3dp-homepage-update/tech-design-analysis.png"
						icon="/tech/icons/design.svg"
					/>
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

				{/* MARK: - 공지사항 / R&D 섹션 */}
				<div className='flex flex-col md:flex-row gap-8 md:gap-10 mb-12'>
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

					{/* MARK: - R&D 섹션 */}
					<div className='flex-1 flex flex-col'>
						<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>R&D</span>
						<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default mb-4'>R&D</h1>

						<div className='flex justify-end items-center mb-6'>
							<a href='/introduce/project' className='flex items-center gap-1 cursor-pointer hover:opacity-70 transition-opacity'>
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
						) : projects.length === 0 ? (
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
									등록된 R&D 프로젝트가 없습니다
								</h3>
								<p className="text-text-description text-12 md:text-14 text-center">
									현재 등록된 R&D 프로젝트가 없습니다.
								</p>
							</div>
						) : (
							<div className='flex flex-col gap-4'>
								{projects.map((project) => (
									<div
										key={project.id}
										className='border border-[#E5E7EB] rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow'
										onClick={() => router.push(`/introduce/project/${project.id}`)}
									>
										<div className='flex items-start gap-3'>
											<div className='w-full aspect-square max-w-[20px] mt-1'>
												<svg xmlns="http://www.w3.org/2000/svg" className='w-full' viewBox="0 0 20 20" fill="none">
													<path d="M10 0C4.477 0 0 4.477 0 10C0 15.523 4.477 20 10 20C15.523 20 20 15.523 20 10C20 4.477 15.523 0 10 0ZM8 14.5V5.5L14 10L8 14.5Z" fill="#039CB9"/>
												</svg>
											</div>
											<div className='flex-1'>
												<div className='flex items-center gap-2 mb-1'>
													<span className='text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-100 text-teal-600'>
														{project.fundingAgency}
													</span>
													<span className='text-[12px] text-[#9CA3AF]'>
														{project.startYear} - {project.endYear}
													</span>
												</div>
												<h2 className='text-[15px] font-medium text-[#111827] line-clamp-2 mb-1'>{project.title}</h2>
												<p className='text-[12px] text-[#9CA3AF] line-clamp-1'>{project.description}</p>
											</div>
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
