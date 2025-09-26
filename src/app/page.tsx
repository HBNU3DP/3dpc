'use client';
import { PartnersLogoSlider } from '@/shared/ui/partners-logo-slider';
import { Footer } from '@/shared/ui/footer';
import { ActivityCard } from '@/entities/home/activity-card';
import { FlipCard } from '@/entities/home/technology-card';
import { InstanceSlider } from '@/entities/home/instance-slider';
import Image from 'next/image';
import { AchivementCards } from '@/entities/home/achivements-card';

export default function Home() {
	return (
		<>
			{/* MARK: - 전체 컨테이너 */}
			<div className='flex flex-col gap-25 px-40'>
					{/* MARK: - Hero */}
					<div className='relative -mx-40'>


					

						{/* MARK: - 비디오 */}
						<div className='relative'>
							<video 
								src='/video/hero.mp4'
								autoPlay
								loop
								muted
								playsInline
								preload='metadata'
								className='w-full object-cover'
							/>

							<div className='absolute inset-0 vignette-overlay'></div>

						{/* TODO: - 상단 nav 컴포넌트 화 */}
						{/* MARK: - 상단 nav (영상 위) */}
						<div className='absolute inset-x-0 top-0 z-20'>
							<div className='mx-40 flex justify-between items-center py-6 border-b border-white/20'>
								{/* MARK: - 로고 */}
								<div className='flex text-white items-center justify-center'>
									<Image
										src={'/logo-3dp.svg'}
										alt='logo'
										width={42}
										height={49}
									/>
									<h1 className='text-semibold text-26 ml-3'>스마트 3D프린팅 센터</h1>
								</div>
								{/* MARK: - 버튼 */}
								<div className='flex gap-9 text-16 text-text-default'>
									<div className='flex text-white justify-center'>
										<p>사업단 소개</p>
										<svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" viewBox="0 0 23 22" fill="none">
											<path d="M5.90009 8.2998L11.3001 13.6998L16.7001 8.2998" stroke="#D8D8D8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
										</svg>
									</div>

									<div className='flex text-white justify-center'>
										<p>핵심 기술</p>
										<svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" viewBox="0 0 23 22" fill="none">
											<path d="M5.90009 8.2998L11.3001 13.6998L16.7001 8.2998" stroke="#D8D8D8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
										</svg>
									</div>

									<div className='flex text-white justify-center'>
										<p>솔루션 및 사례</p>
										<svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" viewBox="0 0 23 22" fill="none">
											<path d="M5.90009 8.2998L11.3001 13.6998L16.7001 8.2998" stroke="#D8D8D8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
										</svg>
									</div>

									<div className='flex text-white justify-center'>
										<p>장비 및 시설</p>
										<svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" viewBox="0 0 23 22" fill="none">
											<path d="M5.90009 8.2998L11.3001 13.6998L16.7001 8.2998" stroke="#D8D8D8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
										</svg>
									</div>

									<div className='flex text-white justify-center'>
										<p>교육 및 지원</p>
										<svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" viewBox="0 0 23 22" fill="none">
											<path d="M5.90009 8.2998L11.3001 13.6998L16.7001 8.2998" stroke="#D8D8D8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
										</svg>
									</div>

									<div className='flex text-white justify-center'>
										<p>소식 및 자료</p>
										<svg xmlns="http://www.w3.org/2000/svg" width="23" height="22" viewBox="0 0 23 22" fill="none">
											<path d="M5.90009 8.2998L11.3001 13.6998L16.7001 8.2998" stroke="#D8D8D8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
										</svg>
									</div>
								</div>
							</div>
						</div>


						


						{/* MARK: - 텍스트 */}
						<div className='absolute inset-0 z-10 text-white flex flex-col items-start justify-center text-start px-40 gap-5'>
							<p>한밭대학교 3D프린팅 사업단</p>
							<h1 className='text-extrabold text-45'>4차 산업혁명을 선도하는<br/>적층제조 기술 전문 기관</h1>
							<p>미래 제조 기술의 혁신을 한밭대학교 3D프린팅 사업단이 함께합니다</p>
						</div>
					</div>
				</div>
				

				{/* MARK: - 연구실 활동 게시판 */}
				<div>
					<div className='mb-12'>
						<span className='text-text-point mb-2'>ACTIVITIES</span>
						<h1 className='text-40 text-semibold text-text-default'>연구실 활동 게시판</h1>
						<p className='text-text-description text-light'>연구실의 다양한 활동 사진을 공유하고 소통하는 공간입니다.</p>
					</div>
					<ActivityCard direction="left"/>
				</div>

				{/* MARK: - 핵심 기술 섹션 */}
				<div className='flex gap-25 items-start'>
					
					{/* MARK: - 기술 카테고리 카드 */}
					<div className='flex-2 grid grid-cols-2 gap-3'>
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
						<span className='text-text-point mb-2'>Core Technologies</span>
						<h1 className='text-40 text-semibold text-text-default'>핵심 기술</h1>
						<p className='text-text-description text-light'>첨단 적층 제조 기술로 미래를 만들어갑니다.</p>
					</div>
				</div>

				{/* MARK: - 대표 성공 사례*/}
				<div>
					<span className='text-text-point mb-2'>INSTANCE</span>
					<h1 className='text-40 text-semibold text-text-default'>대표 성공 사례</h1>
					<p className='text-text-description text-light mb-7'>산학협력을 통한 혁신적인 프로젝트 성과</p>
					<div className='-mx-40'><InstanceSlider /></div>
				</div>


				{/* MARK: - 성과 지표*/}
				<div className='flex flex-col items-center'>
					<span className='text-text-point mb-2'>ACHIEVEMENT</span>
					<h1 className='text-40 text-semibold text-text-default'>숫자로 보는 성과</h1>
					<p className='text-text-description text-light mb-13'>지속적인 성장과 혁신의 결과</p>
					<AchivementCards />

				</div>

				{/* MARK: - 뉴스 및 연구성과*/}
				<div className='flex'>
					<div className='flex-1 flex-col justify-start'>
						<span className='text-text-point mb-2'>NEWS</span>
						<h1 className='text-40 text-semibold text-text-default'>새소식</h1>
						
					</div>
					<div className='flex-1 flex-col'>
						<span className='text-text-point mb-2'>ACHIEVEMENT</span>
						<h1 className='text-40 text-semibold text-text-default'>연구 성과</h1>
					</div>
				</div>

				<div className='mb-12 text-center'>
					<span className='text-text-point mb-3 text-semibold text-32'>협력사 바로가기</span>
					<p className='text-text-default text-default'>최고의 기업 및 기관과 협력하여 미래를 만들어갑니다.</p>
				</div>
			</div>
			
			{/* MARK: - 슬라이더 및 푸터 */}

			<PartnersLogoSlider speed={10} direction="left" />
			<Footer />

		</>
	);
	
}
