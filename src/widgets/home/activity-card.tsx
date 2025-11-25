'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import type { Activity } from '@/types';
import { decodeToken } from '@/shared/lib/auth-utils';

interface ActivityCardProps {
    direction: 'left' | 'right';
    speed?: number;
}

export function ActivityCard({ direction, speed = 200 }: ActivityCardProps) {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [isAdmin, setIsAdmin] = useState(false);

    // 토큰 확인 및 사용자 정보 추출
    useEffect(() => {
        const updateAuthState = () => {
            const token = localStorage.getItem('token');
            if (token) {
                const decoded = decodeToken(token);
                if (decoded) {
                    setIsAdmin(decoded.role === 'admin');
                }
            } else {
                setIsAdmin(false);
            }
        };

        updateAuthState();
        window.addEventListener('auth:changed', updateAuthState);
        return () => window.removeEventListener('auth:changed', updateAuthState);
    }, []);

    // 활동 목록 가져오기
    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const response = await fetch('/api/activity');
                if (!response.ok) throw new Error('Failed to fetch activities');

                const result = await response.json();
                setActivities(result.data || []);
            } catch (err) {
                console.error('Error fetching activities:', err);
            }
        };

        fetchActivities();
    }, []);

    // 권한에 따른 활동 필터링
    const visibleActivities = useMemo(() => {
        return activities.filter(activity => {
            // 임시저장 - 관리자만
            if (activity.publishStatus === 'draft') {
                return isAdmin;
            }

            // 비공개 - 관리자만
            if (activity.publishStatus === 'private') {
                return isAdmin;
            }

            // 공개 - 모두
            return true;
        });
    }, [activities, isAdmin]);

    // 캐러셀을 위해 데이터 4번 복제
    const DATAS = [...visibleActivities, ...visibleActivities, ...visibleActivities, ...visibleActivities];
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
                                className="card px-2 sm:px-3 py-2 py-3 shrink-0 aspect-[355/375] w-[260px] lg:max-w-[355px] lg:max-h-[375px] flex flex-col"
                            >
                                {/* MARK: thumnail 이미지 */}
                                <div className='w-full aspect-[329/165] relative mb-4'>
                                    <Image
                                        src={data.mainImageUrl || " "}
                                        fill
                                        alt={data.title}
                                        className='rounded object-cover object-center'
                                        unoptimized={data.mainImageUrl.includes('s3.amazonaws.com')}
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
