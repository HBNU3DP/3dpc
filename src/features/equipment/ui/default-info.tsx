'use client';
import { useId } from 'react';
import { EQUIPMENT_CATEGORY_OPTIONS } from '@/shared/lib/equipment-category';
import { Dropdown } from '@/shared/ui/dropdown';
import { InputField } from '@/shared/ui/input';
import type { Equipment } from '@/types';
import type { EquipementForm } from '../types';

// MARK: - Equipment 타입에서 추출한 카테고리 옵션
const categoryOptions: Array<{ value: Equipment['category']; label: string }> = [...EQUIPMENT_CATEGORY_OPTIONS];

interface Props {
	formData: EquipementForm;
	onUpdatedField: <K extends keyof EquipementForm>(field: K, value: EquipementForm[K]) => void;
}

export function DefaultInfo({ formData, onUpdatedField }: Props) {
	const idPrefix = useId();
	const nameId = `${idPrefix}-equip-name`;
	const modelId = `${idPrefix}-equip-model`;
	const manufacturerId = `${idPrefix}-equip-manufacturer`;
	const categoryId = `${idPrefix}-equip-category`;
	const descriptionId = `${idPrefix}-equip-description`;

	return (
		<div className="flex-1 form-section">
			<h1>장비 기본 정보</h1>

			<div className="flex-1 flex gap-[25px]">
				<section className="flex-1">
					<label htmlFor={nameId}>장비명 *</label>
					<InputField
						id={nameId}
						placeholder="예 : DED 3D Printer"
						value={formData.name}
						onChange={(e) => onUpdatedField('name', e.target.value)}
					/>
				</section>
				<section className="flex-1">
					<label htmlFor={modelId}>모델명 *</label>
					<InputField
						id={modelId}
						placeholder="예 : M250"
						value={formData.model}
						onChange={(e) => onUpdatedField('model', e.target.value)}
					/>
				</section>
			</div>

			<div className="flex-1 flex gap-[25px]">
				<section className="flex-1">
					<label htmlFor={manufacturerId}>제조사*</label>
					<InputField
						id={manufacturerId}
						placeholder="예 : (주)메이커스엔솔루셔즈"
						value={formData.manufacturer}
						onChange={(e) => onUpdatedField('manufacturer', e.target.value)}
					/>
				</section>
				<section className="flex-1">
					<label htmlFor={categoryId}>카테고리*</label>
					<Dropdown
						id={categoryId}
						placeholder="카테고리를 선택하세요."
						options={categoryOptions}
						value={formData.category}
						onChange={(value) => onUpdatedField('category', value as Equipment['category'])}
					/>
				</section>
			</div>

			<section>
				<label htmlFor={descriptionId}>간단한 소개</label>
				<textarea
					id={descriptionId}
					className="input-filed w-full aspect-[675/94] min-h-[94px] resize-none"
					placeholder="장비에 대한 간단한 설명을 입력하세요"
					value={formData.description}
					onChange={(e) => onUpdatedField('description', e.target.value)}
				/>
			</section>
		</div>
	);
}
