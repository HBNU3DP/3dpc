import React from 'react';

type ContainerProps = {
	children: React.ReactNode;
	className?: string;
};

export function Container({ children, className }: ContainerProps) {
	return (
		// TODO: - 패딩값 조절
		<div className={`w-full mx-auto px-20 2xl:px-40 ${className}`}>
			{children}
		</div>
	)
};