'use client';

import Image from 'next/image';
import gallery_data_2024 from '../../../data/gallery/gallery_data_2024.json';
import gallery_data_2025 from '../../../data/gallery/gallery_data_2025.json';
import printing_contents from '../../../data/printing_contents.json';

type ActivityItem = {
    "board_id": "",
    "title": "",
    "thumbnail_url": "",
    "date": "",
    "author": "",
    "content": ""
};
const DATAS: ActivityItem[] = [
    ...(gallery_data_2024 as ActivityItem[]).map((e) => ({
        board_id: e.board_id,
        title: e.title,
        thumbnail_url: e.thumbnail_url,
        date: e.date,
        author: e.author,
        content: e.content
    })),
    ...(gallery_data_2025 as ActivityItem[]).map((e) => ({
        board_id: e.board_id,
        title: e.title,
        thumbnail_url: e.thumbnail_url,
        date: e.date,
        author: e.author,
        content: e.content
    })),
    ...(printing_contents as ActivityItem[]).map((e) => ({
        board_id: e.board_id,
        title: e.title,
        thumbnail_url: e.thumbnail_url,
        date: e.date,
        author: e.author,
        content: e.content
    }))
]

interface ActivityCardProps {
    direction: 'left' | 'right';
    speed?: number; // seconds per full loop
}

export function ActivityCard({ direction, speed = 200 }: ActivityCardProps) {
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='overflow-hidden w-full transform-gpu will-change-transform'>
                <div
                    className={`flex w-max gap-x-4 sm:gap-x-7 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left': 'animate-scroll-right'}`}
                    style={{ ['--scroll-duration' as any]: `${speed}s` }}
                >
                    {[...DATAS, ...DATAS, ...DATAS, ...DATAS].map((data, index) => {
                        return (
                            <div
                                key={`${data.board_id}-${index}`}
                                id={data.board_id}
                                className="card px-2 sm:px-3 py-2 py-3 shrink-0 aspect-[355/375] w-[260px] lg:max-w-[355px] lg:max-h-[375px] flex flex-col"
                            >
                                {/* MARK: thumnail 이미지 */}
                                <div className='w-full aspect-[329/165] relative mb-4'>
                                    <Image 
                                        src={ data.thumbnail_url|| " "}
                                        fill
                                        alt='image'
                                        className='rounded object-cover object-center'
                                    />
                                </div>
                                
                                {/* MARK: 텍스트 */}
                                <div className='flex flex-col flex-1'>
                                    <>
                                        <h2 className="text-default text-16 text-[16px] lg:text-20 mb-1 lg:mb-4 xl:mb-8">{data.title}</h2>
                                        <p className="text-text-description text-light line-clamp-2 text-[10px] lg:text-[12px] whitespace-pre-line">{data.content}</p>
                                    </>
                                    <p className="mt-auto text-text-description text-light text-[10px] lg:text-[12px]">{data.date} {data.author}</p>
                                </div>
                        
                            </div>
                    );
                })}
            </div>
        </div>




            
        </>
    );
};
