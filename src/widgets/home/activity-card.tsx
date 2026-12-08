'use client';

import { isStorageUrl } from '@/shared/lib/storage-url';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import type { Activity } from '@/types';

interface ActivityCardProps {
    direction: 'left' | 'right';
    speed?: number;
}

export function ActivityCard({ direction, speed = 300 }: ActivityCardProps) {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // 활동 목록 가져오기 (API에서 published만 반환)
    useEffect(() => {
        const fetchActivities = async () => {
            try {
                setIsLoading(true);
                const response = await fetch('/api/activity');
                if (!response.ok) throw new Error('Failed to fetch activities');

                const result = await response.json();
                setActivities(result.data || []);
            } catch (err) {
                console.error('Error fetching activities:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchActivities();
    }, []);

    // 로딩 상태 - 스켈레톤 로더 표시
    if (isLoading) {
        return (
            <div className='overflow-hidden w-full'>
                <div className='flex gap-x-4 sm:gap-x-7'>
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="card px-2 sm:px-3 py-2 py-3 shrink-0 aspect-[355/375] w-[260px] lg:max-w-[355px] lg:max-h-[375px] flex flex-col animate-pulse"
                        >
                            {/* 썸네일 스켈레톤 */}
                            <div className='w-full aspect-[329/165] bg-gray-200 rounded mb-4'></div>
                            
                            {/* 텍스트 스켈레톤 */}
                            <div className='flex flex-col flex-1'>
                                <div className='h-5 bg-gray-200 rounded w-3/4 mb-2'></div>
                                <div className='h-3 bg-gray-200 rounded w-full mb-1'></div>
                                <div className='h-3 bg-gray-200 rounded w-2/3'></div>
                                <div className='mt-auto h-3 bg-gray-200 rounded w-1/2'></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // 빈 상태 처리
    if (activities.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 md:py-28 lg:py-32">
                <div className="w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 mb-6 text-[#DDDDDD]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                        <path
                            fill="currentColor"
                            d="M464 256a208 208 0 1 0-416 0a208 208 0 1 0 416 0M0 256a256 256 0 1 1 512 0a256 256 0 1 1-512 0m134.1-102.1l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L160 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0m192 0l25.9 25.9l25.9-25.9c7.8-7.8 20.5-7.8 28.3 0s7.8 20.5 0 28.3l-25.9 25.9l25.9 25.9c7.8 7.8 7.8 20.5 0 28.3s-20.5 7.8-28.3 0L352 236.4l-25.9 25.9c-7.8 7.8-20.5 7.8-28.3 0s-7.8-20.5 0-28.3l25.9-25.9l-25.9-25.9c-7.8-7.8-7.8-20.5 0-28.3s20.5-7.8 28.3 0M256 288a64 64 0 1 1 0 128a64 64 0 1 1 0-128"
                        />
                    </svg>
                </div>
                <h3 className="text-text-default text-18 md:text-20 lg:text-24 text-semibold mb-2">
                    등록된 활동이 없습니다
                </h3>
                <p className="text-text-description text-14 md:text-16 text-center">
                    현재 등록된 활동이 없습니다.
                </p>
            </div>
        );
    }

    // 캐러셀을 위해 데이터 4번 복제
    const DATAS = [...activities, ...activities, ...activities, ...activities];

    // === JSX ===
    return (
        <>
            {/* MARK: - 전체 컨테이너 */}
            <div className='overflow-hidden w-full transform-gpu will-change-transform'>
                <div
                    className={`flex w-max gap-x-4 sm:gap-x-7 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left': 'animate-scroll-right'}`}
                    style={{ ['--scroll-duration' as any]: `${speed}s` }}
                >
                    {DATAS.map((data, index) => {
                        return (
                            <div
                                key={`${data.id}-${index}`}
                                id={data.id}
                                className="card px-2 sm:px-3 py-2 py-3 shrink-0 aspect-[357/375] w-[260px] md:w-[357px] md:h-[375px] flex flex-col"
                            >
                                {/* MARK: thumnail 이미지 */}
                                <div className='w-full aspect-[329/165] relative mb-4'>
                                    <Image
                                        src={data.mainImageUrl || " "}
                                        fill
                                        alt={data.title}
                                        className='rounded object-cover object-center'
                                        unoptimized={isStorageUrl(data.mainImageUrl)}
                                    />
                                </div>

                                {/* MARK: 텍스트 */}
                                <div className='flex flex-col flex-1'>
                                    <>
                                        <h2 className="text-default text-16 text-[16px] lg:text-20 mb-1 lg:mb-4 xl:mb-8">{data.title}</h2>
                                        <p className="text-text-description text-light line-clamp-2 text-[10px] lg:text-[12px] whitespace-pre-line">{data.content}</p>
                                    </>
                                    <p className="mt-auto text-text-description text-light text-[10px] lg:text-[12px]">{data.activityDate} {data.author}</p>
                                </div>

                            </div>
                    );
                })}
            </div>
        </div>
        </>
    );
};
