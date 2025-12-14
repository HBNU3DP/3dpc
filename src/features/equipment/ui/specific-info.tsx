'use client';
import { InputField } from '@/src/shared/ui/input';
import { EquipementForm } from '../types';

interface Props {
    formData: EquipementForm
    onUpdatedField: (field: keyof EquipementForm, value: any) => void;
}


export function Specifications({formData,onUpdatedField} : Props) {
    return (
        <div className='form-section'>
            <h1>주요 사양</h1>

            <div className='flex-1 flex gap-[25px]'>
                <section id="equip-skills" className='flex-1'>
                    <label>기술 방식 *</label>
                    <InputField
                        placeholder='예 : DED 3D Printer'
                        value={formData.specifications.technology}
                        onChange={(e)=>onUpdatedField("specifications", {
                            ...formData.specifications,
                            technology: e.target.value
                        })}
                    />
                </section>
                <section id="equip-material" className='flex-1'>
                    <label>활용 소재 *</label>
                    <InputField
                        placeholder='예 : M250'
                        value={formData.specifications.material}
                        onChange={(e)=>onUpdatedField("specifications", {
                            ...formData.specifications,
                            material: e.target.value
                        })}
                    />
                </section>
            </div>

            <div className='flex-1 flex gap-[25px]'>
                <section className='flex-1'>
                    <label>제작 크기 *</label>
                    <InputField
                        placeholder='예 : 250 X 250 X 200mm'
                        value={formData.specifications.size}
                        onChange={(e) => onUpdatedField("specifications", {
                            ...formData.specifications,
                            size: e.target.value
                        })}
                    />

                </section>

                <section className='flex-1'>
                    <label>측정 두께 *</label>
                    <InputField
                        placeholder='예 : 0.25mm(T)'
                        value={formData.specifications.layerThickness}
                        onChange={(e)=>onUpdatedField("specifications", {
                            ...formData.specifications,
                            layerThickness: e.target.value
                        })}
                    />
                </section>
            </div>
        </div>
    );
}