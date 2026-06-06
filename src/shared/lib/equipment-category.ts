import type { Equipment } from '@/types';

export const LEGACY_ANALYSIS_CATEGORY = '시험평가';

export const EQUIPMENT_CATEGORY_VALUES = ['PBF', 'DED', 'PLASTIC', '시험·분석', '설계/해석'] as const;

export type NormalizedEquipmentCategory = (typeof EQUIPMENT_CATEGORY_VALUES)[number];

export const EQUIPMENT_CATEGORY_OPTIONS: Array<{
	value: NormalizedEquipmentCategory;
	label: string;
}> = EQUIPMENT_CATEGORY_VALUES.map((category) => ({
	value: category,
	label: category,
}));

export const EQUIPMENT_CATEGORY_ERROR_MESSAGE = `Invalid category. Must be one of: ${EQUIPMENT_CATEGORY_VALUES.join(', ')}`;

export function normalizeEquipmentCategory(category?: string | null): NormalizedEquipmentCategory | null {
	if (!category) {
		return null;
	}

	if (category === LEGACY_ANALYSIS_CATEGORY) {
		return '시험·분석';
	}

	if (EQUIPMENT_CATEGORY_VALUES.includes(category as NormalizedEquipmentCategory)) {
		return category as NormalizedEquipmentCategory;
	}

	return null;
}

export function isValidEquipmentCategory(category: unknown): category is Equipment['category'] {
	return typeof category === 'string' && normalizeEquipmentCategory(category) !== null;
}

export function getEquipmentCategoryLabel(category?: string | null) {
	return normalizeEquipmentCategory(category) || category || '';
}

export function compareEquipmentCategory(a?: string | null, b?: string | null) {
	const aIndex = getEquipmentCategoryIndex(a);
	const bIndex = getEquipmentCategoryIndex(b);

	return aIndex - bIndex;
}

function getEquipmentCategoryIndex(category?: string | null) {
	const normalized = normalizeEquipmentCategory(category);
	return normalized ? EQUIPMENT_CATEGORY_VALUES.indexOf(normalized) : EQUIPMENT_CATEGORY_VALUES.length;
}
