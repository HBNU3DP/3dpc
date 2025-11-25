'use client';

import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	status: 'create' | 'saveDraft' | 'cancle' | 'private';
	children?: ReactNode // NOTE: 버튼 안 컨텐츠
}

export default function Button({
	status,
	children,
	className = '',
	type = 'button',
	...props
}: ButtonProps) {
    // MARK: - 공통 스타일
    const baseStyles = "flex rounded-[10px] text-[12px] md:text-[16px] font-regular py-[7px] px-[15px] gap-[5px]"

    const variantStyles = {
        create: "bg-text-point hover:bg-primary-500 transition-colors text-white",
        saveDraft: "items-center justify-center bg-[#979797] text-white",
        cancle: "border border-[#DDDDDD] text-[##979797]",
        private: "items-center justify-center bg-[#FF9800] hover:bg-[#F57C00] transition-colors text-white",
    }
	// === JSX === 
	return (
		<>
			<button
				type={type}
				className={`${baseStyles} ${variantStyles[status]} ${className}`}
				{...props}
			>{children}</button>
		</>
	);
};
