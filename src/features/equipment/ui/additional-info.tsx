'use client'

import { InputField } from '@/src/shared/ui/input';
import { EquipementForm } from '../types';
import { Dropdown } from '@/src/shared/ui/dropdown';
import type { Equipment } from '@/types';


interface Props {
	formData: EquipementForm;
	onUpdatedField: (field: keyof EquipementForm, value: any) => void;
}

// MARK: 연도 옵션 생성 (현재 연도부터 과거 10년)
const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 10 }, (_, i) => {
	const year = currentYear - i;
	return { value: year.toString(), label: `${year}년` };
});

// MARK: 상태 옵션
const statusOptions: Array<{ value: Equipment['status']; label: string }> = [
	{ value: '운영중', label: '운영중' },
	{ value: '점검중', label: '점검중' },
	{ value: '보관중', label: '보관중' },
	{ value: '폐기', label: '폐기' },
];

export function AdditionalInfo({formData, onUpdatedField}: Props) {
	return (
		<div className='form-section flex-1'>
			<h1>추가 정보</h1>

			<div className='flex-1 flex gap-[31.25px]'>
				<section className='flex-1'>
					<label>구입 연도*</label>
					<Dropdown
						placeholder='연도를 선택하세요'
						options={yearOptions}
						value={formData.purchaseYear}
						onChange={(value) => onUpdatedField('purchaseYear', value)}
					/>
				</section>

				<section className='flex-1'>
					<label>상태*</label>
					<Dropdown
						placeholder='상태를 선택하세요'
						options={statusOptions}
						value={formData.status ?? ''}
						onChange={(value) => onUpdatedField('status', value as Equipment['status'])}
					/>
				</section>
			</div>

			<div className='flex-1 flex gap-[31.25px]'>
				<section className='flex-1'>
					<label>담당자*</label>
					<InputField
						placeholder='담당자명'
						value={formData.managerName}
						onChange={(e) => onUpdatedField('managerName', e.target.value)}
					/>
				</section>

				<section className='flex-1'>
					<label>담당자 연락처*</label>
					<InputField
						placeholder='042-000-0000'
						value={formData.managerPhone}
						onChange={(e) => onUpdatedField('managerPhone', e.target.value)}
					/>
				</section>
			</div>

			<section id="equip-notes">
				<label>비고</label>
				<textarea
					placeholder='기타 참고사항을 입력하세요'
					className='input-filed w-full aspect-[675/94] min-h-[117.5px] resize-none'
					value={formData.notes}
					onChange={(e) => onUpdatedField('notes', e.target.value)}
				/>
			</section>
		</div>
	);
}