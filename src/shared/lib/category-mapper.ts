/**
 * 카테고리 영어 → 한글 매핑
 * 기존 영어로 저장된 데이터를 한글로 표시하기 위한 유틸리티
 */

export const CATEGORY_MAP: Record<string, string> = {
	// 영어 → 한글
	all: '전체',
	research: '연구활동',
	edu: '교육',
	industry: '산학협력',
	academic: '학술발표',
	equipment: '장비도입',
	talent: '인력양성',
	// 한글 → 한글 (이미 한글인 경우 그대로 반환)
	전체: '전체',
	연구활동: '연구활동',
	교육: '교육',
	산학협력: '산학협력',
	학술발표: '학술발표',
	장비도입: '장비도입',
	인력양성: '인력양성',
};

/**
 * 카테고리별 색상 스타일 매핑
 */
export const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
	// 영어 키
	all: { bg: 'bg-gray-100', text: 'text-gray-700' },
	research: { bg: 'bg-blue-100', text: 'text-blue-700' },
	edu: { bg: 'bg-green-100', text: 'text-green-700' },
	industry: { bg: 'bg-purple-100', text: 'text-purple-700' },
	academic: { bg: 'bg-orange-100', text: 'text-orange-700' },
	equipment: { bg: 'bg-cyan-100', text: 'text-cyan-700' },
	talent: { bg: 'bg-pink-100', text: 'text-pink-700' },
	// 한글 키
	전체: { bg: 'bg-gray-100', text: 'text-gray-700' },
	연구활동: { bg: 'bg-blue-100', text: 'text-blue-700' },
	교육: { bg: 'bg-green-100', text: 'text-green-700' },
	산학협력: { bg: 'bg-purple-100', text: 'text-purple-700' },
	학술발표: { bg: 'bg-orange-100', text: 'text-orange-700' },
	장비도입: { bg: 'bg-cyan-100', text: 'text-cyan-700' },
	인력양성: { bg: 'bg-pink-100', text: 'text-pink-700' },
};

/**
 * 카테고리를 한글로 변환
 * @param category - 영어 또는 한글 카테고리
 * @returns 한글 카테고리
 */
export function getCategoryLabel(category: string): string {
	return CATEGORY_MAP[category] || category;
}

/**
 * 카테고리 색상 스타일 가져오기
 * @param category - 영어 또는 한글 카테고리
 * @returns 배경색과 텍스트 색상 클래스
 */
export function getCategoryColor(category: string): { bg: string; text: string } {
	return CATEGORY_COLORS[category] || { bg: 'bg-gray-100', text: 'text-gray-700' };
}

