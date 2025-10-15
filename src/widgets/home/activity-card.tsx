import Image from 'next/image';

const IMAGE = [
    '/dummy/sample-1.png',
    '/dummy/sample-2.png',
    '/dummy/sample-3.png'
]

interface ActivityCardProps {
    direction: 'left' | 'right';
    speed?: number; // seconds per full loop
}

export function ActivityCard({ direction, speed = 30 }: ActivityCardProps) {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='overflow-hidden w-full transform-gpu will-change-transform'>
                <div
                    className={`flex w-max gap-x-4 sm:gap-x-7 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left': 'animate-scroll-right'}`}
                    style={{ ['--scroll-duration' as any]: `${speed}s` }}
                >
                    {[...IMAGE, ...IMAGE, ...IMAGE, ...IMAGE].map((image,index) => {
                        const isDup = index >= IMAGE.length
                        return (
                            <div className="card px-3 py-3 shrink-0 aspect-[71/75] w-[260px] min-w-[260px] lg:w-[355px] lg:min-w-[355px] xl:w-[420px] xl:min-w-[420px] 2xl:w-[480px] 2xl:min-w-[480px]">
                            {/* MARK: thumnail 이미지 */}
                            <div className='w-full aspect-[4/3] relative mb-4'>
                                <Image 
                                    src={image || " "}
                                    fill
                                    alt='image'
                                    className='rounded'
                                />
                            </div>
                            <h2 className="text-default text-16 lg:text-20 xl:text-24 mb-1 lg:mb-4 xl:mb-8">폴리머 3D프린팅 실습 교육</h2>
                            <div className="flex flex-col justify-end">
                                <p className="text-text-description text-light line-clamp-2 mb-13 text-[8px] lg:text-[12px] xl:text-[16px]">폴리머 3D 실습 교육을 했습니다. 폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.</p>
                                <p className="text-text-description text-light text-[8px] lg:text-[12px] xl:text-[16px] 2xl:text-[16px]">2025.12.19.</p>
                        </div>
                        </div>
                    );
                })}
            </div>
        </div>




            
        </>
    );
};
