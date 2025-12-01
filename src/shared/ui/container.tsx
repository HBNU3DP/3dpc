import React from 'react';

type ContainerProps = {
	children: React.ReactNode;
	className?: string;
};

export function Container({ children, className }: ContainerProps) {
	return (
		// NOTE: - 패딩 유지, PC는 1800px 기준
		<div className={`w-full mx-auto px-[20px] sm:px-20 md:px-20 lg:px-40 xl:max-w-[1800px] ${className}`}>
			{children}
		</div>
	)
};
