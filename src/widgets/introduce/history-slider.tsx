'use client';

import { useState } from 'react';

type HistoryEvent = { date: string; text: string };
type HistoryItem = { year: string; events: HistoryEvent[]; };


const HISTORY_ITEMS: HistoryItem[] = [
     {
        year:'2025',
        events: [
            { date: '03.19', text: '지·산·학·연 협력 활성화 산학협력 협약' },
            { date: '06.23', text: 'EOS AMCM과 글로벌 3D 프린팅 기술 협력을 위한 4자 업무 협약 체결' },
            { date: '07.15', text: '제35회 과학기술우수논문상 수상' },
            { date: '07.21', text: '적층제조 기반 맞춤형 유연생산 In-line 공유팩토리 구축사업 체결' },
            { date: '10.27', text: 'Materialize와 글로벌 협력 강화 업무협약'},
            { date: '10.29', text: '우주항공 및 국방 분야 적층 제조 기술 발전과 산업 생태계 확장을 위한 4자 업무협약'}
    ]},
     {
        year:'2024',
        events: [
            { date: '05.01', text: '우주·국방 소부장 3D프린팅 공동제조센터 구축사업 착수' },
            { date: '06.24', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.08', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
    ]},
    {
        year:'2023',
        events: [
            { date: '04.01', text: '면산층 Ti 정광으로부터 1톤/일급 순도 99% TiO2 및 grade 1급 Ti 금속 제조 기술개발 착수' },
            { date: '04.01', text: '적층공정 메타 데이터 기반 3D프린팅 디지털 전환 플랫폼 기술개발 착수' },
            { date: '04.01', text: '정광 Ti 기반 1톤/일급 순도 99% TiO₂ 및 Grade 1 Ti 금속 제조기술 개발 착수' },
            { date: '06.19', text: '사업단 전용공간 확장 (창의혁신관)' },
            { date: '06.26', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.01', text: '공급망 안정화를 위한 국내 타이타늄 최적화 기술개발 착수' },
            { date: '07.10', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.24', text: '고교학점제 실현을 위한 대학연계 교원 다과목 지도역량 강화 직무 연수' },
            { date: '09.21', text: '국방분야 DED 3D프린팅 전문인력양성 실무교육' },
            { date: '11.25', text: '제8회 3D프린팅 BIZCON 경진대회 대상 수상 (최우수상)' },

    ]},
     {
        year:'2022',
        events: [
            { date: '02.14', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '06.27', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.01', text: '민간주도 소형 우주발사체 엔진용 연소기 내열부품 통합 제작기술개발 착수' },
            { date: '07.25', text: '고교학점제 실현을 위한 대학연계 교원 다과목 지도역량 강화 직무 연수' },
            { date: '10.15', text: '제7회 3D프린팅 BIZCON 경진대회 대상 수상 (최우수상)' },
            { date: '10.20', text: '우주핵심부품 개발 및 3D프린팅 기술 경쟁력 강화를 위한 업무협약' },
            { date: '11.29', text: '2022 3D프린팅 활용 우수사례 경진대회 (정보통신산업진흥원장상)' },
            { date: '12.02', text: 'K7U-Belt 창업아이디어 경진대회 (우수상)' },
    ]},
     {
        year:'2021',
        events: [
            { date: '07.12', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.15', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.26', text: '고교학점제 실현을 위한 대학연계 교원 다과목 지도역량 강화 직무 연수' },
            { date: '11.16', text: '산업용 금속 PBF 적층제조 융합기술 교육' },
            { date: '11.20', text: '제6회 3D프린팅 BIZCON 경진대회 대상 수상 (우수상)' },
    ]},
     {
        year:'2020',
        events: [
            { date: '02.14', text: '2019년 지역기업-청년희망이음프로젝트 대상 수상 (산업통상자원부 장관상)' },
            { date: '04.01', text: '스마트 적층제조 공정혁신 지원기반 고도화사업 착수' },
            { date: '08.01', text: '자동차 부품 고품질화 및 생산성 향상을 위한 3D 냉각채널 금형 제조기술 개발 착수' },
            { date: '09.22', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '10.19', text: '철도분야 (대전도시철도공사) 3D프린팅 전문인력양성 기초교육' },
            { date: '10.28', text: '고교학점제 실현을 위한 대학연계 교원 다과목 지도역량 강화 직무연수' },
            { date: '11.09', text: '국방분야 3D프린팅 전문인력양성 실무교육' },
            { date: '11.28', text: '제5회 3D프린팅 BIZCON 경진대회 대상 수상 (과학기술정보통신부 장관상)' },
            { date: '12.02', text: '산업용 금속 DED 적층제조 융합기술 교육' },
    ]},
    {
        year:'2019',
        events: [
            { date: '06.28', text: '국립한밭대학교 3D프린팅사업단 신설' },
            { date: '09.07', text: '제4회 3D프린팅 BIZCON 경진대회 수상 (우수상)' },
            { date: '09.17', text: '(주)한국기술-한밭대 업무협력 협약체결 및 3D프린터 기증' },
            { date: '09.17', text: '대전형 3D프린팅 • 서비스산업 활성화 지원사업 착수' },
    ]},
];
const TRACK = [...HISTORY_ITEMS, ...HISTORY_ITEMS, ...HISTORY_ITEMS, ...HISTORY_ITEMS];

interface HistorySliderProps {
    speed?: number; // NOTE: - 숫자 클 수록 느림(duration)
    mobile?: boolean;
}

export function HistorySlider({ speed = 24, mobile }: HistorySliderProps) {
    const [currentPage, setCurrentPage] = useState(0);

    // 모바일: 수평 타임라인 + 전체 연혁 카드
	if (mobile) {
		const totalSlides = HISTORY_ITEMS.length;
		const lastSlideIndex = Math.max(totalSlides - 1, 0);

		const handleNext = () => setCurrentPage(prev => Math.min(prev + 1, lastSlideIndex));
		const handlePrev = () => setCurrentPage(prev => Math.max(prev - 1, 0));

		return (
			<div className="w-full py-8">
				{/* 타임라인 (카드 밖) - 슬라이드 */}
				<div className="relative px-4 pt-8 pb-6 mb-8 overflow-hidden">
					{/* 슬라이딩 타임라인 */}
					<div
						className="flex transition-all duration-700 ease-in-out"
						style={{ transform: `translateX(-${currentPage * 100}%)` }}
					>
						{HISTORY_ITEMS.map((item, idx) => (
							<div
								key={idx}
								className="flex-[0_0_100%] flex justify-center px-3"
							>
								<div className="relative flex flex-col items-center w-full max-w-[320px]">
									{/* 좌측 레일 */}
									{idx > 0 && (
										<div className="absolute top-[6px] right-1/2 w-[200px] h-px bg-[#039CB9]/60" />
									)}

									{/* 우측 레일 */}
									{idx < HISTORY_ITEMS.length - 1 && (
										<div className="absolute top-[6px] left-1/2 w-[200px] h-px bg-[#039CB9]/60" />
									)}

									{/* 노드 */}
									<div
										className={`relative z-10 flex items-center justify-center ${
											idx > 0 && idx < HISTORY_ITEMS.length - 1 ? 'rounded-full ring-4 ring-primary-400/40' : ''
										}`}
									>
										<div className="relative flex items-center justify-center">
											<div
												className={`rounded-full ${
													idx === 0 || idx === HISTORY_ITEMS.length - 1
														? 'w-5 h-5 bg-[#039CB9] border-2 border-white shadow-md'
														: 'w-4 h-4 bg-primary-500'
												}`}
											/>
											<div
												className={`absolute -top-1 -left-1 rounded-full animate-ping ${
													idx === 0 || idx === HISTORY_ITEMS.length - 1
														? 'w-7 h-7 bg-[#039CB9]/20'
														: 'w-6 h-6 bg-primary-500/20'
												}`}
											/>
										</div>
									</div>

									{/* 연도 */}
									<span className="mt-3 text-[#039CB9] font-bold text-20">
										{item.year}
									</span>
								</div>
							</div>
						))}
					</div>
				</div>

				{/* 카드 컨테이너 - 고정 높이, 슬라이드 */}
				<div className="relative h-[400px] overflow-hidden px-4">
					{/* 슬라이드 트랙 */}
					<div
						className="flex h-full transition-all duration-700 ease-in-out"
						style={{ transform: `translateX(-${currentPage * 100}%)` }}
					>
						{HISTORY_ITEMS.map((item, idx) => (
							<div
								key={idx}
								className="flex-[0_0_100%] h-full flex justify-center px-3"
							>
								{/* 카드 */}
								<div className="w-full max-w-[340px] h-full border border-[#DDDDDD] rounded-lg p-5 bg-white shadow-sm flex flex-col">
									{/* 이벤트 목록 - 스크롤 가능 */}
									<div className="flex-1 overflow-y-auto pr-2">
										<ul className="space-y-3">
											{item.events.map((event, i) => (
												<li key={i} className="flex gap-2 text-[13px] text-[#374151]">
													<span className="text-[#039CB9] font-semibold shrink-0">{event.date}</span>
													<span className="text-regular leading-relaxed">{event.text}</span>
												</li>
											))}
										</ul>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>

				{/* 화살표 네비게이션 */}
				<div className="flex justify-center items-center gap-4 mt-6">
					{/* 이전 버튼 */}
					<button
						onClick={handlePrev}
						disabled={currentPage === 0}
						className={`p-2 transition-all duration-200 ${currentPage === 0 ? 'opacity-30 cursor-not-allowed' : 'opacity-100 hover:scale-110'}`}
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
							<path d="M15 18L9 12L15 6" stroke="#039CB9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
						</svg>
					</button>

					{/* 페이지 인디케이터 */}
					<div className="flex gap-2">
						{HISTORY_ITEMS.map((_, idx) => (
							<button
								key={idx}
								onClick={() => setCurrentPage(idx)}
								className={`h-2 rounded-full transition-all duration-300 ${
									idx === currentPage
										? 'bg-[#039CB9] w-6'
										: 'bg-[#039CB9]/30 w-2 hover:bg-[#039CB9]/50'
								}`}
							/>
						))}
					</div>

					{/* 다음 버튼 */}
					<button
						onClick={handleNext}
						disabled={currentPage === lastSlideIndex}
						className={`p-2 transition-all duration-200 ${currentPage === lastSlideIndex ? 'opacity-30 cursor-not-allowed' : 'opacity-100 hover:scale-110'}`}
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
							<path d="M9 18L15 12L9 6" stroke="#039CB9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
						</svg>
					</button>
				</div>
			</div>
		);
	}

    // 데스크톱: 기존 타임라인
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className="relative overflow-hidden min-h-[480px] max-h-[70vh]">
                {/* MARK: - 중앙 레일 */}
                <div className="absolute left-1/2 inset-0 bg-[#039CB9] w-px" />
                    {/* MARK: - 스크롤 컨텐츠 */}
                    <ul
                        className="flex flex-col transform-gpu will-change-transform gap-4 animate-scroll-up"
                        style={{['--scroll-duration' as any]:  `${speed}s`, }}
                    >
                        {TRACK.map((sec,idx) => {
                            const isDup = idx >= HISTORY_ITEMS.length;
                            const leftSide = (idx % HISTORY_ITEMS.length) % 2 === 0;
                            return (
                                <li key={`${sec.year}-${idx}`} aria-hidden={isDup} className="grid grid-cols-[1fr_24px_1fr] items-center gap-4 py-3">

                                    {/* MARK: - 좌측 */}
                                    <div className={`relative mr-3 ${leftSide ? '' : 'opacity-0'}`}>
                                        {leftSide && (
                                            <div className="flex flex-col-reverse items-end justify-end gap-2 text-right pr-2">
                                                {/* MARK: 날짜(mm/dd) + 텍스트 */}
                                                <ul>
                                                    {sec.events.map((ev, i) => (
                                                        <li key={i} className="history-slider-contents">{ev.text} <span className='font-bold'>{ev.date}</span></li>
                                                    ))}
                                                </ul>
                                                {/* MARK: 연도 */}
                                                <span className="history-slider-year">{sec.year}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* MARK: - 중앙 마커*/}
                                    <div className="relative flex items-center justify-center">
                                        {/* 마커에서 뻗어나가는 선 */}
                                        <span className={`absolute top-1/2 -translate-y-1/2 w-[calc(100%+16px)] border-t border-primary-500/70 ${leftSide ? 'right-1/2' : 'left-1/2'}`} />
                                        {/* 마커 + 두근두근 애니메이션 */}
                                        <div className="relative z-10 flex items-center justify-center">
                                            <span className="block w-2.5 h-2.5 rounded-full bg-primary-500 ring-4 ring-primary-400/40" />
                                            <span className="absolute w-5 h-5 rounded-full bg-primary-500/20 animate-ping" />
                                        </div>
                                    </div>

                                    {/* MARK: - 우측 */}
                                    <div className={`relative ml-3 ${leftSide ? 'opacity-0' : ''}`}>
                                        {!leftSide && (
                                            <div className="flex flex-col items-start justify-start gap-2 text-left pl-2">
                                                <span className="history-slider-year">{sec.year}</span>
                                                <ul>
                                                    {sec.events.map((ev, i) => (
                                                        <li key={i} className="history-slider-contents">
                                                            <span className='font-bold'>{ev.date}</span> {ev.text}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </li>
                            );

                        })
                        }
                    </ul>
            </div>
        </>
    );
}
