import React from 'react';

type ContainerProps = {
	children: React.ReactNode;
	className?: string;
};

export function Container({ children, className }: ContainerProps) {
    return (
        // NOTE: - 패딩 유지, PC는 1120px
        <div className={`w-full mx-auto px-[16px] sm:px-20 md:px-30 lg:px-40 xl:max-w-[1440px] ${className}`}>
            {children}
        </div>
    )
};
