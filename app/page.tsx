'use client';

import { PartnersLogoSlider } from '@/shared/ui/partners-logo-slider';
import { ActivityCard } from '@/widgets/home/activity-card';
import { FlipCard } from '@/widgets/home/technology-card';
import { InstanceSlider } from '@/widgets/home/instance-slider';
import { AchivementCards } from '@/widgets/home/achivements-card';
import { Container } from '@/shared/ui/container';
import { KakaoMap } from '@/widgets/introduce/kakao-maps';


export default function Home() {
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
							className='block w-full h-[50svh] lg:h-[100svh] object-cover w-[100vw] ml-[calc(50%-50vw)] mr-[calc(50%-50vw)'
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
					<div className='full-bleed'><InstanceSlider speed={40}/></div>
				</div>


				{/* MARK: - 성과 지표*/}
				<div className='flex flex-col items-center'>
					<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>ACHIEVEMENT</span>
					<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default'>숫자로 보는 성과</h1>
					<p className='text-text-description text-light mb-13 text-18 lg:text-20 xl:text-22'>지속적인 성장과 혁신의 결과</p>
					<AchivementCards />

				</div>

				{/* MARK: - 뉴스 */}
				<>
					<div className='flex-1 flex-col justify-start'>
						<span className='text-text-point lg:mb-2 text-16 lg:text-20 xl:text-24'>NEWS</span>
						<h1 className='text-36 lg:text-40 xl:text-44 text-semibold text-text-default'>공지사항</h1>
						
					</div>
				</>

				<div className='mb-12 text-center'>
					<span className='text-text-point mb-3 text-semibold text-28 lg:text-32 xl:36'>협력사 바로가기</span>
					<p className='text-text-default text-default text-16 lg:text-20 xl:text-24'>최고의 기업 및 기관과 협력하여 미래를 만들어갑니다.</p>
				</div>
			</div>
			{/* MARK: -  협력사 슬라이더 */}
			{/* TODO: -  협력사 페이지 링크 */}
			<div className='full-bleed'>
				<PartnersLogoSlider speed={40} direction="left" />
			</div>
		</>
	);
	
}
