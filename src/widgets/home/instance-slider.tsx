import Image from 'next/image';

type Slide = { image: string; title: string; description: string; }

const SLIDES: Slide[] = [
    { image: '/instance/image-01.png', title: '맞춤형 의료기기 제작', description: '환자 맞춤형 임플란트 및 수술 도구 개발로 치료 성공률 확산' },
    { image: '/instance/image-02.png', title: '항공우주 부품 개발', description: '티타늄 합금을 이용한 항공기 엔진 부품 경령화 및 성능 향상' },
    { image: '/instance/image-03.png', title: '자동차 경량화 프로젝트', description: '복합소재를 활용한 자동차 부품 경량화로 연비 효율 30%개선' },
];

interface InstanceSliderProps {
    speed?: number; // NOTE: - 숫자 클 수록 느림(duration)
}

// TODO: - 슬라이더 속도 늦추기
export function InstanceSlider({ speed = 30 }: InstanceSliderProps) {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='overflow-hidden w-full transform-gpu will-change-transform'>
                <div
                    className='flex w-max gap-0 animate-scroll-left transform-gpu will-change-transform'
                    style={{ ['--scroll-duration' as any]: `${speed}s` }}
                >
                    {[...SLIDES, ...SLIDES, ...SLIDES, ...SLIDES].map((slide, index) => {
                        const isDup = index >= SLIDES.length;
                        return (
                            <div key={`${slide.image}-${index}`} className='relative min-w-[482px] h-[454px] shrink-0'>
                                <Image
                                    src={slide.image}
                                    fill
                                    alt={slide.title}
                                    className='object-cover'
                                    priority={index === 0}
                                    aria-hidden={isDup}
                                />

                                {/* MARK: - 비네트 */}
                                <div className='absolute inset-0 vignette-overlay'></div>

                                {/* MARK: - 텍스트  */}
                                <div className='absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-right'>
                                    <h2 className='text-white text-30 text-semibold'>{slide.title}</h2>
                                    <p className='text-[#FFFFFF] text-16'>{slide.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
};
