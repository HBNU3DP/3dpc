'use client';

import { useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Container } from '@/shared/ui/container';
import { RegisterForm } from '@/features/auth/register-form';
import { Register, initialRegisterState } from '@/features/auth/types/types';
import { getValidToken } from '@/shared/lib/auth-utils';

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState<Register>(initialRegisterState);

    // 로그인 상태 체크
    useEffect(() => {
        const token = getValidToken();
        if (token) {
            // 이미 로그인된 상태면 홈으로 리다이렉트
            router.push('/');
        }
    }, [router]);

    const updateFormField = useCallback((field: keyof Register, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    return (
        <>
            <header>
                {/* MARK: - Hero */}
                <div className='relative full-bleed'>
                    {/* MARK: - 비디오 */}
                    <div className='full-bleed'>
                        <video
                            src='/video/hero.mp4'
                            autoPlay
                            loop
                            muted
                            playsInline
                            preload='metadata'
                            className='block w-full h-[50svh] md:h-[70svh] lg:h-[100svh] object-cover w-[100vw]'
                        />
                    </div>

                    {/* MARK: - 비네트 */}
                    <div className='absolute inset-0 vignette-overlay' />

                    {/* MARK: - 텍스트 */}
                    <div className='absolute inset-0 z-10 text-white flex flex-col items-start justify-center text-start md:gap-1 lg:gap-5'>
                        <Container className='text-10 md:text-12 lg:text-15 text-white text-default'>
                            <p>한밭대학교 3D프린팅 사업단</p>
                            <h1 className='text-extrabold text-30 md:text-35 lg:text-45 leading-tight'>4차 산업혁명을 선도하는<br/>적층제조 기술 전문 기관</h1>
                            <p>미래 제조 기술의 혁신을 한밭대학교 3D프린팅 사업단이 함께합니다</p>
                        </Container>
                    </div>
                </div>
            </header>

            <main className="pt-14">
                <section>
                    <span className="section-title-en">Register</span>
                    <h1 className="section-title-ko mb-3 lg:mb-6">회원가입</h1>
                </section>

                <div className="w-[726.25px] mx-auto mt-5 mb-[171.25px]">
                    <RegisterForm formData={formData} onUpdateField={updateFormField} />
                </div>
            </main>
        </>
    );
}

