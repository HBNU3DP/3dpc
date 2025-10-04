'use client';

type Data = { id:string; title: string; subTitle: string; description: {title: string; description:string}[] };
const DATAS: Data[] = [
    { id: '01', title:'연구 개발', subTitle:'적층기술 고도화',
        description: [
            {
                title: '장비성능 향상',
                description: '금속 PBF / DED\n플라스틱 FDM, SLA',
            },
            {
                title: '적층소재 특화',
                description: '적층소재 특성 분석\n적층 특성 소재 개발',
            },
            {
                title: '적층공정 최적화',
                description: '적층공정 파라미터 도출\n적층 공정 시뮬레이션',
            }
        ]
    },
    { id: '02', title:'인력 양성', subTitle:'전문인재 확보',
        description: [
            {
                title: '기초 교육',
                description: '재학생 및 재직자 대상\n3D프린팅 이론 및 실습',
            },
            {
                title: '실무 교육',
                description: '3D프린팅 전문기업 연계\n산업현장별 맞춤형 활용',
            },
            {
                title: '융합 교육',
                description: '3D프린팅+디지털 기술\n산학연 협력 프로젝트',
            }
        ]
    },
    { id: '03', title:'기업 지원', subTitle:'적층 산업 활성화',
        description: [
            {
                title: '제조 서비스',
                description: '시제품 제작\n산업용 부품/제품',
            },
            {
                title: '컨설팅',
                description: '적층 장비/소재/공정 기술\n적층 기술 제품 적용',
            },
            {
                title: '시험/분석',
                description: '적층소재 적합성\n출력물 물성',
            }
        ]
    },
    { id: '04', title:'디지털 전환', subTitle:'디지털 플랫폼 구축',
        description: [
            {
                title: '데이터 수집/저장',
                description: '전주기 데이터 수집\n데이터 구조화',
            },
            {
                title: '데이터 분석/활용',
                description: '통합 데이터 시각화\nAI 모델 학습',
            },
            {
                title: '플랫폼 개발/구축',
                description: '모니터링 시스템\n통합체계 구축',
            }
        ]
    }
]


export function SubjectIntroduction() {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className="w-full flex gap-7.5">
                {/* MARK: - 개별 카드 */}
                    {DATAS.map((section, _) => (
                        <div className="w-full">
                            {/* 타이틀 */}
                            <h2 className="text-bold text-[#1F2937] text-20 pb-1.5">
                                <span className="text-primary-500">{section.id} </span>{section.title}
                            </h2>
                            <div className="bg-gradient-to-r from-[#039CB9] to-[#039CB900] h-[3px] mb-1.5"/>
                            <h3 className="text-primary-500 text-16 text-semibold">{section.subTitle}</h3>

                            {/* 설명 */}
                            <div className="p-6 flex flex-col">
                                <div>
                                    <p className="text-semibold text-[#374151] text-[15px]">{section.description[0].title}</p>
                                    <p className="text-regular text-[12px] text-[#4B5563] whitespace-pre-line mb-3.5">{section.description[0].description}</p>
                                    <div className="h-1 border-b border-dashed border-[#E5E7EB]"/>
                                </div>
                                

                                <div>
                                    <p className="text-semibold text-[#374151] text-[15px] mt-3.5">{section.description[1].title}</p>
                                    <p className="text-regular text-[12px] text-[#4B5563] mb-3.5">{section.description[1].description}</p>
                                    <div className="h-1 border-b border-dashed border-[#E5E7EB]"/>
                                </div>

                                <div>
                                    <p className="text-semibold text-[#374151] text-[15px] mt-3.5">{section.description[2].title}</p>
                                    <p className="text-regular text-[12px] text-[#4B5563]">{section.description[2].description}</p>
                                </div>
                            </div>

                        </div>

                    ))}
                
                
            </div>
        </>
    );
};