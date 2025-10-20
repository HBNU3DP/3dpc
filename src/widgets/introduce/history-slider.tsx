'use client';

type HistoryEvent = { date: string; text: string };
type HistoryItem = { year: string; events: HistoryEvent[]; };


const HISTORY_ITEMS: HistoryItem[] = [
    {
        year:'2019',
        events: [
            { date: '06.28', text: '한밭대학교 3D프린팅사업단 신설' },
            { date: '09.07', text: '제4회 3D프린팅 BIZCON 경진대회 수상 (우수상)' },
            { date: '09.17', text: '(주)한국기술-한밭대 업무협력 협약체결 및 3D프린터 기증' },
            { date: '09.17', text: '대전형 3D프린팅 • 서비스산업 활성화 지원사업 착수' },
    ]},
    {
        year:'2020',
        events: [
            { date: '02.14', text: '2019년 지역기업-청년희망이음프로젝트 대상 수상 (산업통상자원부 장관상)' },
            { date: '04.01', text: '스마트 적층제조 공정혁신 지원기반 고도화사업 착수' },
            { date: '08.01', text: '자동차 부품 고품질화 및 생산성 향상을 위한 3차원 냉각채널 주조용 금형 제조기술개발 착수' },
            { date: '09.22', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '10.19', text: '철도분야 (대전도시철도공사) 3D프린팅 전문인력양성 기초교육' },
            { date: '10.28', text: '고교학점제 실현을 위한 대학연계 교원 다과목 지도역량 강화 직무연수' },
            { date: '11.09', text: '국방분야 3D프린팅 전문인력양성 실무교육' },
            { date: '11.28', text: '제5회 3D프린팅 BIZCON 경진대회 대상 수상 (과학기술정보통신부 장관상)' },
            { date: '12.02', text: '산업용 금속 DED 적층제조 융합기술 교육' },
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
        year:'2023',
        events: [
            { date: '04.01', text: '면산층 Ti 정광으로부터 1톤/일급 순도 99% TiO2 및 grade 1급 Ti 금속 제조 기술개발 착수' },
            { date: '04.01', text: '적층공정 메타 데이터 기반 3D프린팅 디지털 전환 플랫폼 기술개발 착수' },
            { date: '06.19', text: '사업단 전용공간 확장 (창의혁신관)' },
            { date: '06.26', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.01', text: '공급망 안정화를 위한 국내 타이타늄 최적화 기술개발 착수' },
            { date: '07.10', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.24', text: '고교학점제 실현을 위한 대학연계 교원 다과목 지도역량 강화 직무 연수' },
            { date: '09.21', text: '국방분야 DED 3D프린팅 전문인력양성 실무교육' },
            { date: '11.25', text: '제8회 3D프린팅 BIZCON 경진대회 대상 수상 (최우수상)' },

    ]},
    {
        year:'2024',
        events: [
            { date: '05.01', text: '우주·국방 소부장 3D프린팅 공동제조센터 구축사업 착수' },
            { date: '06.24', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
            { date: '07.08', text: '국방분야 3D프린팅 전문인력양성 기초교육' },
    ]},
    {
        year:'2025',
        events: [
            { date: '03.19', text: '지·산·학·연 협력 활성화 산학협력 협약' },
            { date: '06.23', text: 'EOS AMCM과 글로벌 3D 프린팅 기술 협력을 위한 4자 업무 협약 체결' },
            { date: '07.15', text: '제35회 과학기술우수논문상 수상' },
            { date: '07.21', text: '적층제조 기반 맞춤형 유연생산 In-line 공유팩토리 구축사업 체결' },
    ]},
];
const TRACK = [...HISTORY_ITEMS, ...HISTORY_ITEMS, ...HISTORY_ITEMS, ...HISTORY_ITEMS];

interface HistorySliderProps {
    speed?: number; // NOTE: - 숫자 클 수록 느림(duration)
    mobile?: boolean;
}

export function HistorySlider({ speed = 24, mobile }: HistorySliderProps) {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className="relative overflow-hidden min-h-[480px] max-h-[70vh]">
                {/* MARK: - 중앙 레일 */}
                <div className="absolute left-1/2 inset-0 bg-[#039CB9] w-px" />
                    {/* MARK: - 스크롤 컨텐츠 */}
                    <ul
                        className="flex flex-col transform-gpu will-change-transform gap-4 animate-scroll-up"
                        style={{['--scroll-duration' as any]:  `${ mobile ? 100 : speed }s`, }}
                    >
                        {TRACK.map((sec,idx) => {
                            const isDup = idx >= HISTORY_ITEMS.length;
                            const leftSide = (idx % HISTORY_ITEMS.length) % 2 === 0;
                            return (
                                <li aria-hidden={isDup} className="grid grid-cols-[1fr_24px_1fr] items-center gap-4 py-3">

                                    {/* MARK: - 좌측 */}
                                    <div className={`relative ${leftSide ? '' : 'opacity-0'}`}>
                                        {leftSide && (
                                            <>
                                                <div className="flex flex-col-reverse items-center justify-end gap-3 text-right">
                                                    <span className="absolute right-[-16px] top-1/2 -translate-y-1/2 w-4 border-t border-primary-500/70" />
                                                    {/* MARK: 날짜(mm/dd) + 텍스트 */}
                                                    <ul>
                                                        { sec.events.map((ev, i) => (
                                                            <li className="history-slider-contents">{ev.text} {ev.date}</li>
                                                        ))}
                                                    </ul>
                                                    {/* MARK: 연도 */}
                                                    <span className="history-slider-year">{sec.year}</span>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* MARK: - 중앙 마커*/}
                                    <div className="relative flex items-start justify-center pt-[6px]">
                                        <span className="block w-2.5 h-2.5 rounded-full bg-primary-500 ring-4 ring-primary-400/40" />
                                    </div>

                                    {/* MARK: - 우측 */}
                                    <div className={`relative ${leftSide ? 'opacity-0' : ''}`}>
                                        {!leftSide && (
                                            <>
                                                <div className="flex flex-col items-center justify-start gap-3 text-left">
                                                    <span className="absolute left-[-16px] top-1/2 -translate-y-1/2 w-4 border-t border-primary-500/70" />
                                                    <span className="history-slider-year pr-0 pl-1 lg:pl-2">{sec.year}</span>
                                                    <ul>
                                                        { sec.events.map((ev, i) => (
                                                            <li className="history-slider-contents">{ev.date} {ev.text}</li>
                                                        ))}
                                                    </ul>
                                                    
                                                    
                                                </div>

                                            </>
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
