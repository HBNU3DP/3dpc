'use client';

import { useCallback, useState } from "react";
import { useRouter } from 'next/navigation';
import { Login } from './types';
import { InputField } from '@/shared/ui/input';
import Button from "@/src/shared/ui/button";

interface LoginProps {
    formData: Login;
    onUpdateField: (filed: keyof Login, value: any) => void;
}

export function LoginForm({ formData, onUpdateField}: LoginProps) {
    const router = useRouter();

    // MARK: - 필드 입력 검증
    function validateLogin() {
        if (formData.id.length === 0) {
            alert('아이디를 입력해주세요.');
            return false;
        }
        if (formData.password.length === 0) {
            alert("비밀번호를 입력해주세요.");
            return false;
        }
        return true;
    }

    // MARK: - 로그인 핸들러
    const handleLogin = async () => {

        const isValid = validateLogin();

        if (!isValid) {
            return;
        }

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: formData.id, password: formData.password})
            })
            const data = await res.json();

            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                router.push('/')
            } else {
                alert(data.error || '로그인에 실패했습니다.');
            }
        } catch (error) {
            alert('로그인 중 오류가 발생했습니다.');
        }
    }


    return (
        <>
            <div className="form-section w-full">
                <h1>로그인</h1>
                
                <section className="login-id">
                    <InputField
                        placeholder="아이디를 입력해주세요"
                        value={formData.id}
                        type="id"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdateField('id', e.target.value)}
                    />
                </section>

                <section className="login-pw">
                    <InputField
                        placeholder="비밀번호를 입력해주세요"
                        value={formData.password}
                        type="password"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdateField('password', e.target.value)}
                    />
                </section>

                <footer className="flex justify-end">
                    <Button 
                        status="create"
                        onClick={() => handleLogin()}
                        className="py-[12px] px-[40px]">
                        <p>로그인</p>
                    </Button>
                </footer>
            </div>
        </>
    );
    


}