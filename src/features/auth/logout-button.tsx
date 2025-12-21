'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/shared/ui/button';
import { logoutClient } from './types/logout';

interface LogoutButtonProps {
	redirectTo?: string;
	className?: string;
	label?: string;
	onLoggedOut?: () => void;
}

export function LogoutButton({
	redirectTo = '/',
	className = '',
	label = '로그아웃',
	onLoggedOut,
}: LogoutButtonProps) {
	const router = useRouter();

	const handleLogout = useCallback(async () => {
		await logoutClient(onLoggedOut);
		router.push(redirectTo);
	}, [router, redirectTo, onLoggedOut]);

	return (
		<Button status='cancle' className={className} onClick={handleLogout}>
			<p>{label}</p>
		</Button>
	);
}
