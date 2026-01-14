'use client';

import Image from 'next/image';
import { SubjectIntroduction } from '@/widgets/introduce/smart-3d-printing';
import { HeroBackground } from '@/widgets/hero-background';
import { HistorySlider } from '@/widgets/introduce/history-slider';
import { KakaoMap } from '@/widgets/introduce/kakao-maps';
import { KakaoMapTest } from '@/widgets/introduce/kakao-maps-test';
import { KakaoMapV2 } from '@/widgets/introduce/kakao-maps-v2';
import { useMediaQuery } from '@/shared/lib/use-media-query';
import { ProjectCards } from '@/widgets/introduce/project-cards';
import { OrganizationChart } from '@/widgets/introduce/organization-chart';
import { MemberList } from '@/src/widgets/introduce/member-list';

export default function Intro() {
	const isMobile = useMediaQuery('(max-width: 600px)');

    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div id="introduce" className='flex flex-col'>
                <HeroBackground 
                    title='연구소 소개'
                    description='About Hanbat University 3D Printing Business Division'
                />
                {/* MARK: - 센터장 인사말 */}
                <div className="flex flex-col items-center md:flex-row md:justify-between  py-10 sm:py-12 md:py-14 md:gap-25">
                    {/* 텍스트 */}
                    <div className="flex flex-col items-start">
                        <span className="section-title-en">Message from the Director</span>
                        <h1 className="section-title-ko mb-3 md:mb-6">연구소장 인사말</h1>

                        <div className="director-message">
                            <p>안녕하십니까,<br/>국립한밭대학교 스마트 3D프린팅 연구소 연구소장 최균석입니다.</p>
                            <p>우리 사업단은 4차 산업 혁신의 핵심 분야인 3D프린팅 기술 중에서도<br/><b>국산 장비·공정 개발과 실용 중심 연구</b>에 집중하고 있습니다.</p>
                            <p><b>국내 기술 기반의 적층 제조장비, 공정 최적화, 실증 연구</b>를 통해<br/>국내 제조 경쟁을 높이는 것을 목표로 하고 있습니다.</p>
                            <p>또한 기업과 연계한 현장 중심 교육, 실습 장비 기반의 전문 인력 양성 프로그램을 운영하여<br/><b>산업이 필요로 하는 인재를 길러내는 데에도 힘쓰고 있습니다.</b></p>
                            <p>이를 통해 연구성과가 산업 적용으로 이어지고, 인력 양성이 기술 발전으로 연결되는 선순환을 만들고자 합니다.</p>
                            <p>앞으로도 <b>국산 3D프린팅 기술 개발과 실무형 인재 양성</b>을 바탕으로<br/>국내 3D프린팅 산업 발전에 지속적으로 기여하겠습니다.</p>

                        </div>
                        
                        {/* MARK: - 서명 */}
                        <div className="flex gap-1 sm:gap-3 md:gap-5 text-bold text-12 sm:text-16 md:text-20">
                            <p>최균석</p>
                            <p>CHOI, KYUNSUK</p>
                        </div>
                        <p className='text-16 text-default'>국립한밭대학교 스마트 3D프린팅 연구소 연구소장</p>
                    </div>
                    {/* 센터장 이미지 */}
                    <div className='relative aspect-[323/431] w-[220px] h-[295px] sm:min-w-[270px] sm:min-h-[360px] md:min-w-[323px] md:min-h-[431px]'>
                            <Image 
                                src={'/intro/professor.png'}
                                alt='image'
                                fill
                                className='bg-gradient-to-r from-[#848484] to-[#B4B3B1] rounded-[15px]'
                            />
                    </div>
                </div>

                {/* MARK: - 3D 프린팅 소개 */}
                <div className='pt-14 pb-8'>
                    <div className='flex flex-col items-center'>
                        <span className='section-title-en'>3D PRINTING 연구소</span>
                        <h1 className='section-title-ko'>역할 및 목적</h1>
                        <p className='text-text-description text-regular text-center whitespace-pre text-16 md:text-18 mt-6 mb-20'>{"스마트 3D 프린팅 연구소는 3D 프린팅 장비, 소재, 공정, 소프트웨어 기술을 연구하고 발전시키는 데 중점을 두고 있는 창의적인 공간입니다.\n 다양한 전공 분야의 학생들이 3D 프린팅 기술을 활용하여 독창적인 제조공정을 연구하고, 산업 전반에 걸쳐 3D 프린팅의 적용 가능성을 확대하기 위해 노력하고 있습니다."}</p>
                    </div>
                    <SubjectIntroduction />
                </div>

                {/* MARK: - 슬로건 */}
                <div className='py-6 border-y text-center border-[#E5E7EB] mt-5'>
                    <p className='text-bold text-20'>국립한밭대학교 스마트 3D프린팅 연구소는 언제나 <span className='text-[#1A7AA4]'>도전</span>과 <span className='text-[#1A7AA4]'>변화</span>를 두려워하지 않고, 끊임없이 발전해 나가는 연구소로서의 역할을 다할 것입니다.</p>
                    <p className='text-text-point text-regular text-18'>The HBNU 3D Printing Laboratory will always embrace challenges and change, fulfilling its role as a leading research institution.</p>
                </div>

                {/* MARK: - 연혁 */}
                <div className='flex flex-col items-center py-14'>
                    <span className='section-title-en'>HISTORY</span>
                    <h1 className='section-title-ko'>연혁</h1>
                    <p className='section-description'>History & Milestones</p>
                    
                    <HistorySlider speed={55} mobile={isMobile === true} />
                </div>

                {/* MARK: - 조직도 */}
                <div className='flex flex-col items-center py-14'>
                    <span className='section-title-en'>ORGANIZATION</span>
                    <h1 className='section-title-ko'>조직도</h1>
                    <div className='mt-10 w-full'>
                        <OrganizationChart />
                    </div>
                </div>

                {/* MARK: - 조직 및 구성원 */}
                <div className='flex flex-col items-center py-14'>
                    <span className='section-title-en'>ORGANIZATION & MEMBERS</span>
                    <h1 className='section-title-ko'>조직 및 구성원</h1>
                    <MemberList />
                </div>

                {/* MARK: - rnd 프로젝트 */}
                <div className='mb-14'>
                    <div className='flex flex-col items-center'>
                        <span className='section-title-en'>PROJECT</span>
                        <h1 className='section-title-ko'>주요 R&D 프로젝트</h1>
                        <p className='section-description mb-20'>국책과제 및 산학협력을 통한 핵심 기술 개발</p>
                    </div>
                    <ProjectCards />
                </div>

                {/* MARK: - 오시는 길 */}
                <div>
                    {/* 텍스트 */}
                    <div className='py-14 flex flex-col items-center'>
                        <span className='section-title-en'>Location & directions</span>
                        <h1 className='section-title-ko'>오시는 길</h1>
                    </div>

					{/* MARK: - 사진 및 지도 */}
					<div className='flex flex-col md:flex-row md:items-stretch pb-14'>
						{/* MARK: - 지도 */}
						<div className='w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-auto md:flex-1 md:min-h-[360px]'>
							<KakaoMapV2 />
						</div>
						
						{/* MARK: - 구분선 */}
						<div className='block md:hidden my-6 h-px w-full bg-[#039CB9]/20' />
						<div className='hidden mx-4 md:block self-stretch w-px bg-[#039CB9]/20' />
                        
                        
                        {/* MARK: - 사업단 본부, 연구동 */}
                        <div className='flex-1 grid grid-cols-1 items-center gap-1 md:gap-4'>
                            {/* 사업단 본부 */}
                            <div className='flex flex-col md:flex-row items-start md:items-end gap-3'>
                                {/* 이미지 */}
                                <div className='building-img shrink-0'>
                                    <Image 
                                        src={'/intro/hanbat-01.png'}
                                        alt='image'
                                        fill
                                        className='rounded-[15px]'
                                    />
                                </div>
                                {/* 텍스트(위치정보) */}
                                <div className='mt-2 md:mt-0'>
                                    <div className='flex gap-1'>
                                        <Image 
                                            src={'/intro/ic-location.svg'}
                                            alt='icon'
                                            width={16}
                                            height={20}
                                        />
                                        <h3 className='text-semibold text-[15px] md:text-[16px] lg:text-18 whitespace-nowrap'>국립한밭대학교 스마트 3D프린팅 연구소 본부</h3>
                                    </div>
                                    <div className='text-[#374151] text-regular text-14 lg:text-15'>
                                        <p>대전광역시 유성구 동서대로 125</p>
                                        <p>국립한밭대학교 S5동 111호 스마트 3D프린팅 연구소</p>
                                    </div>

                                </div>
                            </div>

                            {/* 연구동 */}
                            <div className='flex flex-col md:flex-row items-start md:items-end gap-3'>
                                <div className='building-img shrink-0'>
                                    <Image 
                                        src={'/intro/hanbat-02.png'}
                                        alt='image'
                                        fill
                                        className='rounded-[15px]'
                                    />
                                </div>
                                {/* 텍스트(위치정보) */}
                                <div className='mt-2 md:mt-0'>
                                    <div className='flex gap-1'>
                                        <Image 
                                            src={'/intro/ic-location.svg'}
                                            alt='icon'
                                            width={16}
                                            height={20}
                                        />
                                        <h3 className='text-semibold text-16 lg:text-18'>3D 프린팅 연구동</h3>
                                    </div>
                                    <div className='text-[#374151] text-regular text-14 lg:text-15'>
                                        <p>대전광역시 유성구 동서대로 125</p>
                                        <p>국립한밭대학교 S5동 111호 3D프린팅 사업단</p>
                                    </div>

                                </div>
                            </div>
                        </div>
                            
                    </div>
                </div>
                
            </div>
        </>
    );
}
