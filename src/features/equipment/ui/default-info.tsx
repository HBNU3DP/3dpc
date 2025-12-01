'use client';
import { Dropdown } from '@/shared/ui/dropdown';
import { EquipementForm } from '../types';
import { InputField } from '@/shared/ui/input';
import type { Equipment } from '@/types';

// MARK: - Equipment 타입에서 추출한 카테고리 옵션
const categoryOptions: Array<{ value: Equipment['category']; label: string }> = [
	{ value: 'PBF', label: 'PBF' },
	{ value: 'DED', label: 'DED' },
	{ value: 'PLASTIC', label: 'PLASTIC' },
	{ value: '설계/해석', label: '설계/해석' },
	{ value: '분석', label: '분석' },
];

interface Props {
    formData: EquipementForm
    onUpdatedField: (field: keyof EquipementForm, value: any) => void;

}

export function DefaultInfo({ formData, onUpdatedField}: Props) {
    return (
        <div className='flex-1 form-section'>
            <h1>장비 기본 정보</h1>

            <div className='flex-1 flex gap-[31.25px]'>
                <section id="equip-name" className='flex-1'>
                    <label>장비명 *</label>
                    <InputField
                        placeholder='예 : DED 3D Printer'
                        value={formData.name}
                        onChange={(e) => onUpdatedField('name', e.target.value)}
                    />
                </section>
                <section id="equip-model" className='flex-1'>
                    <label>모델명 *</label>
                    <InputField
                        placeholder='예 : M250'
                        value={formData.model}
                        onChange={(e) => onUpdatedField('model', e.target.value)}
                    />
                </section>
            </div>

            <div className='flex-1 flex gap-[31.25px]'>
                <section id="equip-manufacturer" className='flex-1'>
                    <label>제조사*</label>
                    <InputField
                        placeholder='예 : (주)메이커스엔솔루셔즈'
                        value={formData.manufacturer}
                        onChange={(e) => onUpdatedField('manufacturer', e.target.value)}
                    />
                </section>
                <section id="equip-category" className='flex-1'>
                    <label>카테고리*</label>
                    <Dropdown
                        placeholder='카테고리를 선택하세요.'
                        options={categoryOptions}
                        value={formData.category}
                        onChange={(value) => onUpdatedField('category', value as Equipment['category'])}
                    />
                </section>
            </div>

            <section id="equip-description">
                <label>간단한 소개</label>
                <textarea
                    className='input-filed w-full aspect-[675/94] min-h-[117.5px] resize-none'
                    placeholder='장비에 대한 간단한 설명을 입력하세요'
                    value={formData.description}
                    onChange={(e) => onUpdatedField('description', e.target.value)}
                />
            </section>
        </div>
    );
}