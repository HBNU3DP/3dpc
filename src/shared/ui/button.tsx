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
    const baseStyles = "flex rounded-[12.5px] text-[15px] md:text-[20px] font-regular py-[8.75px] px-[18.75px] gap-[6.25px]"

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
