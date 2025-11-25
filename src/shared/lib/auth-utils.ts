'use client';

/**
 * JWT 토큰 디코딩 및 만료 체크 유틸리티
 */

export interface DecodedToken {
	userId: string;
	role: string;
	iat: number;
	exp: number;
}

/**
 * JWT 토큰 디코딩
 */
export function decodeToken(token: string): DecodedToken | null {
	try {
		const payload = JSON.parse(atob(token.split('.')[1]));
		return payload;
	} catch {
		return null;
	}
}

/**
 * 토큰 만료 여부 확인
 */
export function isTokenExpired(token: string): boolean {
	try {
		const payload = decodeToken(token);
		if (!payload) return true;
		
		// 현재 시간이 만료 시간보다 크면 만료됨
		return Date.now() > payload.exp * 1000;
	} catch {
		return true;
	}
}

/**
 * 토큰 유효성 검증 (존재 여부 + 만료 여부)
 */
export function isTokenValid(token: string | null): boolean {
	if (!token) return false;
	return !isTokenExpired(token);
}

/**
 * localStorage에서 토큰 가져오기 및 유효성 검증
 */
export function getValidToken(): string | null {
	if (typeof window === 'undefined') return null;
	
	const token = localStorage.getItem('token');
	if (!token) return null;
	
	if (isTokenExpired(token)) {
		// 만료된 토큰은 자동 삭제
		localStorage.removeItem('token');
		localStorage.removeItem('user');
		return null;
	}
	
	return token;
}

/**
 * 인증 상태 변경 이벤트 발생
 */
export function emitAuthChanged() {
	if (typeof window === 'undefined') return;
	window.dispatchEvent(new Event('auth:changed'));
}

/**
 * 로그아웃 처리 (토큰 삭제 + 이벤트 발생)
 */
export function logout(redirectTo?: string) {
	if (typeof window === 'undefined') return;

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

	emitAuthChanged();

	if (redirectTo) {
		window.location.href = redirectTo;
	}
}

