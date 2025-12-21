'use client';

export function clearAuthStorage() {
	if (typeof window === 'undefined') {
		return;
	}

	// 모든 인증 관련 localStorage 항목 삭제
	localStorage.removeItem('token');
	localStorage.removeItem('user');
	localStorage.removeItem('isAdmin');
	localStorage.removeItem('accessToken');
	localStorage.removeItem('refreshToken');

	// 혹시 모를 다른 인증 관련 항목들도 삭제
	const keysToRemove: string[] = [];
	for (let i = 0; i < localStorage.length; i++) {
		const key = localStorage.key(i);
		if (key && (key.includes('auth') || key.includes('token') || key.includes('user'))) {
			keysToRemove.push(key);
		}
	}
	keysToRemove.forEach(key => localStorage.removeItem(key));
}

export function emitAuthChanged() {
	if (typeof window === 'undefined') {
		return;
	}

	window.dispatchEvent(new Event('auth:changed'));
}

export async function logoutClient(onAfter?: () => void) {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
        console.error('Logout API error:', error);
    }
	clearAuthStorage();
	emitAuthChanged();
	onAfter?.();
}
