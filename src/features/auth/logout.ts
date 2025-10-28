'use client';

export function clearAuthStorage() {
	if (typeof window === 'undefined') {
		return;
	}

	localStorage.removeItem('token');
	localStorage.removeItem('user');
}

export function emitAuthChanged() {
	if (typeof window === 'undefined') {
		return;
	}

	window.dispatchEvent(new Event('auth:changed'));
}

export function logoutClient(onAfter?: () => void) {
	clearAuthStorage();
	emitAuthChanged();
	onAfter?.();
}
