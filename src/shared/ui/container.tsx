import React from 'react';

type ContainerProps = {
	children: React.ReactNode;
	className?: string;
};

export function Container({ children, className }: ContainerProps) {
    return (
        // NOTE: - 모바일은 패딩 유지, PC는 1120px
        <div className={`w-full mx-auto px-5 sm:px-8 md:px-0 md:max-w-[1120px] ${className}`}>
            {children}
        </div>
    )
};
