import Image from 'next/image';

const IMAGE = [
    '/dummy/sample-1.png',
    '/dummy/sample-2.png',
    '/dummy/sample-3.png'
]

interface ActivityCardProps {
    direction: 'left' | 'right';
}

export function ActivityCard({direction}:ActivityCardProps) {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='overflow-hidden w-full transform-gpu will-change-transform'>
                <div className={`flex gap-x-4 sm:gap-x-7 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left': 'animate-scroll-right'}`}>
                    {[...IMAGE,...IMAGE,...IMAGE, ,...IMAGE, ,...IMAGE].map((image,index) => {
                        const isDup = index >= IMAGE.length
                        return (
                            <div className="card px-3 py-3 w-[70vw] min-w-[70vw] sm:w-[260px] sm:min-w-[260px] md:w-[280px] md:min-w-[280px]">
                                {/* MARK: thumnail 이미지 */}
                                <div className='w-full h-[180px] relative mb-4'>
                                    <Image 
                                        src={image || " "}
                                        fill
                                        alt='image'
                                        className='rounded'
                                    />
                                </div>
                                <h2 className="text-default text-20 mb-4">폴리머 3D프린팅 실습 교육</h2>
                                <div className="flex flex-col justify-end">
                                    <p className="text-text-description text-light line-clamp-2 mb-13 text-[12px]">폴리머 3D 실습 교육을 했습니다. 폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.폴리머 3D 프린팅 실습 교육을 했습니다.</p>
                                    <p className="text-text-description text-light text-[12px]">2025.12.19.</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>




            
        </>
    );
};