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
                                <div className='relative aspect-square min-w-[250px] shrink-0'>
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
                                <div className='absolute inset-0 z-10 flex flex-col items-center justify-end px-6 text-center py-4 sm:py-6 md:py-8 lg:py-10 '>
                                    <h2 className='text-white text-[22.5px] lg:text-30 text-semibold'>{slide.title}</h2>
                                    <p className='text-[#FFFFFF] text-12 lg:text-13'>{slide.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
};
