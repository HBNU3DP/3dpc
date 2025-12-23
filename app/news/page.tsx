'use client';

import { HeroBackground } from "@/widgets/hero-background";
import { ActivityCards } from '@/widgets/news/activity-cards';
import { NoticeCards } from '@/widgets/news/notice-cards';
import { ResearchCards } from '@/widgets/news/research-cards';
import { PressCards } from '@/widgets/news/press-cards';
import { AwardCards } from '@/widgets/news/award-cards';
import { useRouter } from "next/navigation";
import  Button  from '@/shared/ui/button';
import type { CSSProperties } from 'react';



export default function News() {
    const router = useRouter();
	const scaleResetStyle = { '--scale-factor': 1 } as CSSProperties;
    return (
        <>
            <div id="news" className="flex flex-col">
                <HeroBackground 
                    title="소식 및 자료"
                    description="최신 공지사항, 언론보도, 연구자료를 확인하세요"
                />

                {/* MARK: - NOTICE(공지사항)*/}
                <div className="my-14" style={scaleResetStyle}>
                    <span className="section-title-en">NOTICE</span>
                    <h1 className="section-title-ko">공지사항</h1>
                    <p className="section-description mb-20">사업단의 중요한 소식과 공지사항을 확인하세요</p>
                    <NoticeCards />
                </div>

                {/* MARK: - ACTIVITY */}
                <div className="my-14" style={scaleResetStyle}>
                    <span className="section-title-en">ACTIVITY</span>
                    <h1 className="section-title-ko">연구소 활동</h1>
                    <p className="section-description mb-20">연구소 활동과 관련된 주요 소식과 공지사항을 확인하세요</p>
                    <ActivityCards />
                    
                </div>

                {/* MARK: - AWARD */}
                <div className="my-14" style={scaleResetStyle}>
                    <span className="section-title-en">AWARD</span>
                    <h1 className="section-title-ko">수상 내역</h1>
                    <p className="section-description mb-20">연구실 주요 수상 내역을 확인하세요</p>
                    <AwardCards />
                </div>

                {/* MARK: - PRESS */}
                <div className="my-14" style={scaleResetStyle}>
                    <span className="section-title-en">PRESS</span>
                    <h1 className="section-title-ko">언론보도</h1>
                    <p className="section-description mb-20">사업단의 중요한 언론 보도를 확인하세요</p>
                    <PressCards />
                </div>

                {/* MARK: - DOCUMENTATION */}
                <div id="documentation" className="my-14" style={scaleResetStyle}>
                    <span className="section-title-en">DOCUMENTATION</span>
                    <h1 className="section-title-ko">연구 자료실</h1>
                    <p className="section-description mb-20">사업단의 연구 논문, 보고서, 특허 등을 확인하세요</p>
                    <ResearchCards />
                </div>
            </div>
        </>
    );
};
