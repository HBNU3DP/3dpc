'use client';

import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    status: 'create' | 'saveDraft' | 'cancle'; 
    children?: ReactNode // NOTE: 버튼 안 컨텐츠
}

export default function Button({ status, children, className="", ...props}: ButtonProps) {
    // MARK: - 공통 스타일
    const baseStyles = "rounded-[5px] text-white"

    const variantStyles = {
        create: "w-fit bg-text-point hover:bg-primary-500 transition-colors text-[12px] md:text-[16px] font-regular py-[7px] px-[15px] flex gap-[5px]",
        saveDraft: "flex justify-center bg-[#979797] aspect-[130/54] max-w-[130px] text-[12px] md:text-[16px] font-regular py-[12px] px-[15px] flex gap-[5px]",
        cancle: "",
    }
	// === JSX === 
	return (
		<>
			<button
				type="button"
				className={`${baseStyles} ${variantStyles[status]} ${className}`}
				{...props}
			>{children}</button>
		</>
	);
};
