'use client';

import { useState, useEffect } from 'react';
import { PartnersLogoSlider } from '@/shared/ui/partners-logo-slider';
import { ActivityCard } from '@/widgets/home/activity-card';
import { FlipCard } from '@/widgets/home/technology-card';
import { InstanceSlider } from '@/widgets/home/instance-slider';
import { AchivementCards } from '@/widgets/home/achivements-card';
import { Container } from '@/shared/ui/container';
import { KakaoMap } from '@/widgets/introduce/kakao-maps';
import type { Notice } from '@/types';


export default function Home() {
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
							src='/video/hero.mp4'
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
						<Container className='text-10 md:text-12 lg:text-15 text-white text-default'>
							<p>한밭대학교 3D프린팅 사업단</p>
							<h1 className='text-extrabold text-30 md:text-35 lg:text-45 leading-tight'>4차 산업혁명을 선도하는<br/>적층제조 기술 전문 기관</h1>
							<p>미래 제조 기술의 혁신을 한밭대학교 3D프린팅 사업단이 함께합니다</p>
						</Container>
					</div>
				</div>
				

				{/* MARK: - 연구실 활동 게시판 */}
				<div>
					<div className='flex flex-col items-start mb-1 lg:mb-3'>
						<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>ACTIVITIES</span>
						<h1 className='text-36 text-36 lg:text-40 xl:text-44 text-semibold text-text-default'>센터 활동</h1>
						<p className='text-text-description text-light text-18 lg:text-20 xl:text-22'>연구실의 다양한 활동 사진을 공유하고 소통하는 공간입니다.</p>
					</div>
					<ActivityCard direction="left"/>
				</div>

				{/* MARK: - 핵심 기술 섹션 */}
				<div className='flex flex-col-reverse lg:flex-row gap-8 lg:gap-16 items-start'>
					{/* MARK: - 기술 카테고리 카드 */}
					<div className='flex-2 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full'>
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
						<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>Core Technologies</span>
						<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default'>핵심 기술</h1>
						<p className='text-text-description text-light text-18 lg:text-20 xl:text-22'>첨단 적층 제조 기술로 미래를 만들어갑니다.</p>
					</div>
				</div>

				{/* MARK: - 대표 성공 사례*/}
				<div>
					<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>INSTANCE</span>
					<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default'>대표 성공 사례</h1>
					<p className='text-text-description text-light mb-3 lg:mb-7 lg:mb-11 text-18 lg:text-20 xl:text-22'>산학협력을 통한 혁신적인 프로젝트 성과</p>
					<div><InstanceSlider speed={40}/></div>
				</div>


				{/* MARK: - 성과 지표*/}
				<div className='flex flex-col items-center'>
					<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>ACHIEVEMENT</span>
					<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default'>숫자로 보는 성과</h1>
					<p className='text-text-description text-light mb-13 text-18 lg:text-20 xl:text-22'>지속적인 성장과 혁신의 결과</p>
					<AchivementCards />

				</div>

				{/* MARK: - 뉴스 */}
				<div className='flex-1 flex-col'>
					<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>NEWS</span>
					<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default mb-4'>공지사항</h1>

					<div className='flex justify-end items-center mb-6'>
						<a href='/news' className='flex items-center gap-1 cursor-pointer hover:opacity-70 transition-opacity'>
							<p className='font-[400] text-[#9F9F9F] text-[18.75px]'>전체보기</p>
							<div className='aspect-square max-w-[22.5px]'>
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
						<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
							{notices.map((notice) => (
								<a
									key={notice.id}
									href={`/news/notice/${notice.id}`}
									className='flex flex-col gap-[13.75px] cursor-pointer hover:opacity-70 transition-opacity'
								>
									<h1 className='line-clamp-2 text-text-default text-16 font-semibold'>{notice.title}</h1>
									<p className='text-[#C7C7C7] font-[300] text-[13.75px]'>
										{new Date(notice.publishedAt || notice.createdAt).toLocaleDateString('ko-KR')}
									</p>
								</a>
							))}
						</div>
					)}
				</div>

				<div className='mb-12 text-center'>
					<span className='text-text-point mb-3 text-semibold text-28 lg:text-32 xl:36'>협력사 바로가기</span>
					<p className='text-text-default text-default text-16 lg:text-20 xl:text-24'>최고의 기업 및 기관과 협력하여 미래를 만들어갑니다.</p>
				</div>
			</div>
			{/* MARK: -  협력사 슬라이더 */}
			<div className='full-bleed'>
				<PartnersLogoSlider speed={40} direction="left" />
			</div>
		</>
	);
	
}
