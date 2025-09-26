'use client';

import Image from 'next/image';
import { SubjectIntroduction } from '@/entities/introduce/smart-3d-printing';

export default function Intro() {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div id="introduce" className='flex flex-col px-40'>
                
                <div className='relative h-[846px] -mx-40'>
                    <Image 
                        src={'/hero-bg.png'}
                        alt='background'
                        fill
                        priority
                        sizes='100vw'
                        className='object-cover'
                    />
                    {/* 비네트 */}
                    <div className='vignette-overlay'></div>
                    {/* 텍스트 */}
                    <div className='text-white absolute inset-0 left-1/2 top-1/2 text-center z-10 -translate-x-1/2 gap-5'>
                        <h1 className='text-extrabold text-45'>사업단 소개</h1>
                        <p className='text-default text-20'>About Hanbat University 3D Printing Business Division</p>
                    </div>
                </div>
                {/* MARK: - 센터장 인사말 */}
                <div className="flex justify-between py-14">
                    {/* 텍스트 */}
                    <div className="flex flex-col items-start">
                        <span className="section-title-en">Message from the Director</span>
                        <h1 className="section-title-ko mb-6">센터장 인사말</h1>

                        <div className="flex flex-col gap-4 text-regular text-text-default mb-9">
                            <p>안녕하십니까,<br/>한밭대학교 3D프린팅 사업단 센터장 최균석입니다.</p>
                            <p>4차 산업혁명의 핵심 기술인 3D프린팅 분야에서 우리 사업단은 혁신적인 연구개발과<br/>실용적인 기술이전 을 통해 국가 제조업 경쟁력 강화에 기여하고 있습니다.</p>
                            <p>특히 금속 및 폴리머 적층제조 기술의 선도적 연구를 바탕으로, 항공우주, 자동차, 의료기기 등<br/>다양한 산업 분야의 혁신을 지원하며, 미래 제조업의 새로운 패러다임을 제시하고 있습 니다.</p>
                            <p>앞으로도 산학협력을 통한 기술 혁신과 전문인력 양성에 최선을 다하겠습니다.</p>

                        </div>
                        
                        {/* MARK: - 서명 */}
                        <div className="flex gap-5 text-bold text-20">
                            <p>최균석</p>
                            <p>CHOI, KYUNSUK</p>
                        </div>
                        <p className='text-16 text-default'>한밭대학교 3D프린팅 사업단 센터장</p>
                    </div>
                    {/* 센터장 이미지 */}
                    <div className=''>
                        <Image 
                            src={'/intro/professor.png'}
                            alt='image'
                            width={323}
                            height={431}
                            className='bg-gradient-to-r from-[#848484] to-[#B4B3B1] rounded-[15px]'
                        />
                    </div>

                </div>

                




                {/* MARK: - 3D 프린팅 소개 */}
                <div className='py-14'>
                    <span className='section-title-en'>3D PRINTING</span>
                    <h1 className='section-title-ko'>SMART 3D PRINTING</h1>
                    <p className='text-text-description text-regular text-18 mt-6 mb-20'>스마트 3D 프리팅 연구소는 3D 프린팅 장비, 소재, 공정, 소프트웨어 기술을 연구하고 발전시키는 데 중점을 두고 있는 창의적인 공간입니다. 다양한 전공 분야의 학생들이 3D 프린팅 기술을 활용하여 독창적인 제조공정을 연구하고, 산업 전반에 걸쳐 3D 프린팅의 적용 가능성을 확대하가 위해 노력하고 있습니다.</p>
                    <SubjectIntroduction />
                </div>

                {/* MARK: - 디자인 문구 */}
                <div className='py-6 border-y text-center border-[#E5E7EB]'>
                    <p className='text-bold text-20'>한밭대학교 스마트 3D 프린팅 연구소는 언제나 <span className='text-[#1A7AA4]'>도전</span>과 <span className='text-[#1A7AA4]'>변화</span>를 두려워하지 않고, 끊임없이 발전해 나가는 연구소로서의 역할을 다할 것입니다.</p>
                    <p className='text-text-point text-regular text-18'>The HBNU 3D Printing Laboratory will always embrace challenges and change, fulfilling its role as a leading research institution.</p>
                </div>

                {/* MARK: - 연혁 */}
                <div className='flex flex-col items-center py-14'>
                    <span className='section-title-en'>HISTORY</span>
                    <h1 className='section-title-ko'>연혁</h1>
                    <p className='text-[#9F9F9F] text-regular'>History & Milestones</p>
                </div>

                {/* MARK: - 조직도 */}
                <div className='flex flex-col items-center py-14'>
                    <span className='section-title-en'>organization</span>
                    <h1 className='section-title-ko'>조직도</h1>
                    <p className='text-text-description text-light'>전문가들이 모여 3D프린팅 기술의 미래를 이끌어갑니다</p>
                </div>


                {/* MARK: - 조직 및 구성원 */}
                <div className='flex flex-col items-center py-14'>
                    <span className='section-title-en'>Organization & Members</span>
                    <h1 className='section-title-ko'>조직 및 구성원</h1>
                </div>

                {/* MARK: - 오시는 길 */}
                <div>
                    {/* 텍스트 */}
                    <div className='py-14 flex flex-col items-center'>
                        <span className='section-title-en'>Location & directions</span>
                        <h1 className='section-title-ko'>오시는 길</h1>
                    </div>

                    {/* 사진 및 지도 */}
                    <div className='flex'>
                        테스트
                        <div className="h-100 w-px bg-[#039CB9]/20"></div>
                        
                        <div className='flex flex-col gap-3 pl-4'>
                            {/* 사업단 본부 */}
                            <div className='flex items-end gap-3'>
                                {/* 이미지 */}
                                <Image 
                                    src={'/intro/hanbat-01.png'}
                                    alt='image'
                                    width={253}
                                    height={188}
                                    className='rounded-[15px]'
                                />
                                {/* 텍스트(위치정보) */}
                                <div className='gap-3'>
                                    <div className='flex gap-1'>
                                        <Image 
                                            src={'/intro/ic-location.svg'}
                                            alt='icon'
                                            width={16}
                                            height={20}
                                        />
                                        <h3 className='text-semibold text-18'>국립 한밭대학교 3D 프린팅 사업단 본부</h3>
                                    </div>
                                    <div className='text-[#374151] text-regular text-15'>
                                        <p>대전광역시 유성구 동서대로 125</p>
                                        <p>한밭대학교 S5동 111호 3D프린팅 사업단</p>
                                    </div>

                                </div>
                            </div>

                            {/* 연구동 */}
                            <div className='flex items-end gap-3'>
                                <Image 
                                    src={'/intro/hanbat-02.png'}
                                    alt='image'
                                    width={253}
                                    height={188}
                                    className='rounded-[15px]'
                                />
                                {/* 텍스트(위치정보) */}
                                <div className='gap-3'>
                                    <div className='flex gap-1'>
                                        <Image 
                                            src={'/intro/ic-location.svg'}
                                            alt='icon'
                                            width={16}
                                            height={20}
                                        />
                                        <h3 className='text-semibold text-18'>3D 프린팅 연구동</h3>
                                    </div>
                                    <div className='text-[#374151] text-regular text-15'>
                                        <p>대전광역시 유성구 동서대로 125</p>
                                        <p>한밭대학교 S5동 111호 3D프린팅 사업단</p>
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