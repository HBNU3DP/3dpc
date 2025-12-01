'use client';

import type { ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Register } from './types/types';
import { InputField } from '@/shared/ui/input';
import Button from "@/shared/ui/button";

interface RegisterProps {
    formData: Register;
    onUpdateField: (field: keyof Register, value: any) => void;
}

export function RegisterForm({ formData, onUpdateField }: RegisterProps) {
    const router = useRouter();

    // MARK: - 필드 입력 검증
    function validateRegister() {
        if (formData.id.length === 0) {
            alert('아이디를 입력해주세요.');
            return false;
        }
        if (formData.password.length === 0) {
            alert("비밀번호를 입력해주세요.");
            return false;
        }
        if (formData.password.length < 6) {
            alert("비밀번호는 최소 6자 이상이어야 합니다.");
            return false;
        }
        if (formData.password !== formData.passwordConfirm) {
            alert("비밀번호가 일치하지 않습니다.");
            return false;
        }
        if (formData.name.length === 0) {
            alert("이름을 입력해주세요.");
            return false;
        }
        if (formData.email.length === 0) {
            alert("이메일을 입력해주세요.");
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            alert("올바른 이메일 형식이 아닙니다.");
            return false;
        }
        return true;
    }

    // MARK: - 회원가입 핸들러
    const handleRegister = async () => {
        const isValid = validateRegister();

        if (!isValid) {
            return;
        }

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: formData.id,
                    password: formData.password,
                    name: formData.name,
                    email: formData.email
                })
            });
            const data = await res.json();

            if (data.success) {
                alert('회원가입이 완료되었습니다. 로그인해주세요.');
                router.push('/login');
            } else {
                alert(data.error || '회원가입에 실패했습니다.');
            }
        } catch (error) {
            alert('회원가입 중 오류가 발생했습니다.');
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        await handleRegister();
    };

    // === JSX ===
    return (
        <form className="form-section w-full" onSubmit={handleSubmit}>
            <h1>회원가입</h1>
            
            <section className="register-id">
                <label className="form-label">아이디</label>
                <InputField
                    placeholder="아이디를 입력해주세요"
                    value={formData.id}
                    type="text"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdateField('id', e.target.value)}
                />
            </section>

            <section className="register-password">
                <label className="form-label">비밀번호</label>
                <InputField
                    placeholder="비밀번호를 입력해주세요 (최소 6자)"
                    value={formData.password}
                    type="password"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdateField('password', e.target.value)}
                />
            </section>

            <section className="register-password-confirm">
                <label className="form-label">비밀번호 확인</label>
                <InputField
                    placeholder="비밀번호를 다시 입력해주세요"
                    value={formData.passwordConfirm}
                    type="password"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdateField('passwordConfirm', e.target.value)}
                />
            </section>

            <section className="register-name">
                <label className="form-label">이름</label>
                <InputField
                    placeholder="이름을 입력해주세요"
                    value={formData.name}
                    type="text"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdateField('name', e.target.value)}
                />
            </section>

            <section className="register-email">
                <label className="form-label">이메일</label>
                <InputField
                    placeholder="이메일을 입력해주세요"
                    value={formData.email}
                    type="email"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdateField('email', e.target.value)}
                />
            </section>

            <footer className="flex justify-end gap-4">
                <Button 
                    status="cancle"
                    type="button"
                    onClick={() => router.push('/login')}
                    className="py-[15px] px-[50px]">
                    <p>취소</p>
                </Button>
                <Button 
                    status="create"
                    type="submit"
                    className="py-[15px] px-[50px]">
                    <p>회원가입</p>
                </Button>
            </footer>
        </form>
    );
}

