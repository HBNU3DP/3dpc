// TITLE: - 인터랙션 카드 1장
'use client';

import { useState } from 'react';
import Image from 'next/image';

interface FlipCardProps {
    id: string;
    title: string; // NOTE: -  제목
    category: string; // NOTE: - 오른쪽 사이드에 텍스트 인터렉션 타겟
    description: string;
    image: string;
    icon: string;
}

export function FlipCard({id, title, category, description, image, icon} : FlipCardProps) {
    // === State ===
    const [isFlipped, setIsFlipped] = useState<boolean>(false);

    // === handler ===
    const handleMouseEnter = () => { setIsFlipped(true) };
    const handleMouseLeave = () => { setIsFlipped(false) };

    // === JSX ===
    return (
        <> 
            {/* MARK: - 전체 컨테이너 */}
            <div className='relative w-full aspect-[4/3] sm:aspect-[3/2] lg:aspect-[5/3] [perspective:900px] md:[perspective:1200px]'
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {/* MARK: - 앞면 */}
                <div className={`absolute inset-0 w-full h-full transition-transform duration-700 [backface-visibility:hidden] ${isFlipped ? '[transform:rotateY(-180deg)]' : '[transform:rotateY(0deg)]'}`}>
                    {/* MARK: - 이미지 레이어 */}
                    <div className='relative w-full h-full overflow-hidden rounded'>
                        <Image 
                            src={image}
                            fill
                            alt='image'
                            className='object-cover'
                        />
                        {/* MARK: - 비네트 */}
                        <div className='absolute inset-0 vignette-overlay'></div>
                    </div>

                    {/* MARK: - 콘텐츠 */}
                    <div className='absolute inset-0 z-10 flex items-center justify-center'>
                        <div className='flex flex-col items-center gap-2'>
                            {/* MARK: - 아이콘 */}
                            <div className='relative aspect-[1/1] w-[45px] min-w-[45px] lg:w-[80px] lg:min-w-[80px]'>
                                <Image 
                                    src={icon}
                                    alt='icon'
                                    fill
                                />
                            </div>
                            

                            {/* MARK: - 카테고리 */}
                            <h2 className='text-white text-semibold text-21px lg:text-[31.25px]'>
                                {category}
                            </h2>
                        </div>
                    </div>
                </div>
                
                {/* MARK: - 뒷면 */}
                <div className={`absolute inset-0 w-full h-full transition-transform duration-700 [backface-visibility:hidden] ${isFlipped ? '[transform:rotateY(0deg)]' : '[transform:rotateY(180deg)]'}`}>
                    {/* MARK: - 배경 */}
                    <div className='w-full h-full relative bg-[#EDF7F9] border border-border rounded overflow-hidden'>
                        {/* MARK: - 벡터 장식 (왼쪽) */}
                        <div className='absolute -top-10 -left-16 [transform:rotateY(180deg)]'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150" fill="none" className={`${isFlipped ? 'blur-xs':''}`}>
                                <path d="M89.3263 24.498C89.3263 28.0727 88.5407 31.4724 87.0963 34.5472L100.476 57.3452C94.4704 63.6697 86.7416 68.3693 78.0498 70.7441L64.9995 48.496L47.7681 77.8685C53.2163 79.5684 58.9939 80.4933 65.0249 80.4933C82.9405 80.4933 98.9303 72.319 109.345 59.4951C112.158 56.0454 117.251 55.4954 120.748 58.2452C124.245 60.9949 124.803 66.0445 122.015 69.4942C108.61 85.9429 88.0593 96.492 64.9995 96.492C56.0291 96.492 47.4134 94.8921 39.4818 91.9673L25.1392 116.415C23.9482 118.44 22.1744 120.09 20.0458 121.14L6.00723 128.064C4.74021 128.689 3.24513 128.614 2.05413 127.889C0.863135 127.164 0.128265 125.865 0.128265 124.49V110.641C0.128265 108.541 0.685753 106.466 1.77539 104.616L16.9796 78.6935C13.736 75.8937 10.7205 72.819 8.03445 69.4942C5.22167 66.0445 5.8045 61.0199 9.30147 58.2452C12.7984 55.4704 17.8918 56.0454 20.7046 59.4951C22.149 61.2699 23.6948 62.9448 25.3166 64.5196L42.9028 34.5472C41.4837 31.4974 40.6728 28.0977 40.6728 24.498C40.6728 11.2491 51.5692 0.5 64.9995 0.5C78.4299 0.5 89.3263 11.2491 89.3263 24.498ZM94.6478 98.9668C102.909 95.767 110.485 91.2674 117.175 85.7429L128.249 104.616C129.313 106.441 129.896 108.516 129.896 110.641V124.49C129.896 125.865 129.161 127.164 127.97 127.889C126.779 128.614 125.284 128.689 124.017 128.064L109.979 121.14C107.85 120.09 106.076 118.44 104.885 116.415L94.6478 98.9668ZM64.9995 32.4973C67.1502 32.4973 69.2127 31.6545 70.7334 30.1544C72.2541 28.6542 73.1085 26.6195 73.1085 24.498C73.1085 22.3764 72.2541 20.3418 70.7334 18.8416C69.2127 17.3414 67.1502 16.4987 64.9995 16.4987C62.8489 16.4987 60.7864 17.3414 59.2657 18.8416C57.745 20.3418 56.8906 22.3764 56.8906 24.498C56.8906 26.6195 57.745 28.6542 59.2657 30.1544C60.7864 31.6545 62.8489 32.4973 64.9995 32.4973Z" fill="white"/>
                            </svg>
                        </div>

                        {/* MARK: - 벡터 장식 (오른쪽) */}
                        <div className='absolute bottom-2 -right-14 [transform:rotateY(180deg)]'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150" fill="none" className={`${isFlipped ? 'blur-xs':''}`}>
                                <path d="M89.3263 24.498C89.3263 28.0727 88.5407 31.4724 87.0963 34.5472L100.476 57.3452C94.4704 63.6697 86.7416 68.3693 78.0498 70.7441L64.9995 48.496L47.7681 77.8685C53.2163 79.5684 58.9939 80.4933 65.0249 80.4933C82.9405 80.4933 98.9303 72.319 109.345 59.4951C112.158 56.0454 117.251 55.4954 120.748 58.2452C124.245 60.9949 124.803 66.0445 122.015 69.4942C108.61 85.9429 88.0593 96.492 64.9995 96.492C56.0291 96.492 47.4134 94.8921 39.4818 91.9673L25.1392 116.415C23.9482 118.44 22.1744 120.09 20.0458 121.14L6.00723 128.064C4.74021 128.689 3.24513 128.614 2.05413 127.889C0.863135 127.164 0.128265 125.865 0.128265 124.49V110.641C0.128265 108.541 0.685753 106.466 1.77539 104.616L16.9796 78.6935C13.736 75.8937 10.7205 72.819 8.03445 69.4942C5.22167 66.0445 5.8045 61.0199 9.30147 58.2452C12.7984 55.4704 17.8918 56.0454 20.7046 59.4951C22.149 61.2699 23.6948 62.9448 25.3166 64.5196L42.9028 34.5472C41.4837 31.4974 40.6728 28.0977 40.6728 24.498C40.6728 11.2491 51.5692 0.5 64.9995 0.5C78.4299 0.5 89.3263 11.2491 89.3263 24.498ZM94.6478 98.9668C102.909 95.767 110.485 91.2674 117.175 85.7429L128.249 104.616C129.313 106.441 129.896 108.516 129.896 110.641V124.49C129.896 125.865 129.161 127.164 127.97 127.889C126.779 128.614 125.284 128.689 124.017 128.064L109.979 121.14C107.85 120.09 106.076 118.44 104.885 116.415L94.6478 98.9668ZM64.9995 32.4973C67.1502 32.4973 69.2127 31.6545 70.7334 30.1544C72.2541 28.6542 73.1085 26.6195 73.1085 24.498C73.1085 22.3764 72.2541 20.3418 70.7334 18.8416C69.2127 17.3414 67.1502 16.4987 64.9995 16.4987C62.8489 16.4987 60.7864 17.3414 59.2657 18.8416C57.745 20.3418 56.8906 22.3764 56.8906 24.498C56.8906 26.6195 57.745 28.6542 59.2657 30.1544C60.7864 31.6545 62.8489 32.4973 64.9995 32.4973Z" fill="white"/>
                            </svg>
                        </div>

                        {/* MARK: - 콘텐츠 */}
                        <div className='absolute inset-0 flex flex-col justify-center items-center text-center p-6'>
                            <h2 className='text-text-default text-21px lg:text-[31.25px] font-semibold mb-2 lg:mb-4'>
                                {title}
                            </h2>
                            <p className='text-[20px] lg:text-[25px] text-text-default text-light'>
                                {description}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
