import Image from 'next/image';

type Slide = { image: string; title: string; description: string; }

const SLIDES: Slide[] = [
    // !REPLACE_1: 국방 분야 연구 및 교육 지원 관련 이미지 (1:1 비율)
    { image: '/instance/image-01.png', title: '국방 분야 연구 및 교육 지원', description: '국방 분야 적용 기술 연구와 함께 군 관계자를 대상으로 한 적층제조 교육 프로그램 운영' },
    // !REPLACE_2: 항공우주 분야 연구 관련 이미지 (1:1 비율)
    { image: '/instance/image-02.png', title: '항공우주 분야 연구', description: '항공우주 부품 출력을 위한 형상·공정 조건 최적화 및 출력 품질 개선 연구' },
    // !REPLACE_3: 자동차 분야 연구 관련 이미지 (1:1 비율)
    { image: '/instance/image-03.png', title: '자동차 분야 연구', description: '자동차 부품 경량화 및 제조 공정 개선을 위한 연구' },
];

interface InstanceSliderProps {
    speed?: number; // NOTE: - 숫자 클 수록 느림(duration)
}


export function InstanceSlider({ speed = 30 }: InstanceSliderProps) {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='flex flex-col'>
                <div
                    className={`flex flex-col sm:flex-row gap-0 w-full justify-center`}>
                    {SLIDES.map((slide, index) => {
                        return (
                            <div key={`${slide.image}-${index}`} className='relative w-full'>
                                <div className='relative aspect-square min-w-[200px] shrink-0'>
                                    <Image
                                        src={slide.image}
                                        fill
                                        alt={slide.title}
                                        className='object-cover'
                                    />
                                </div>

                                {/* MARK: - 비네트 */}
                                <div className='absolute inset-0 vignette-overlay'></div>

                                {/* MARK: - 텍스트  */}
                                <div className='absolute inset-0 z-10 flex flex-col items-center justify-end px-6 text-center py-4 sm:py-6 md:py-10 bottom-10'>
                                    <h2 className='text-white text-[18px] md:text-30 text-semibold'>{slide.title}</h2>
                                    <p className='text-[#FFFFFF] text-12 md:text-13'>{slide.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
};
