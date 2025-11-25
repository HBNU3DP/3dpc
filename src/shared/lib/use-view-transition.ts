'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useViewTransition() {
	const router = useRouter();

	const push = useCallback(
		(href: string) => {
			// View Transitions API 지원 확인
			if (typeof document !== 'undefined' && 'startViewTransition' in document) {
				(document as any).startViewTransition(() => {
					router.push(href);
				});
			} else {
				// 지원하지 않으면 일반 라우팅
				router.push(href);
			}
		},
		[router]
	);

	return { push };
}

