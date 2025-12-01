'use client';

import Image from 'next/image';
import { EquipementForm } from '@/src/features/equipment/types';

interface Props {
    formData: EquipementForm
}

export function EquipPreview({formData}: Props) {
    return (
        <div className="form-section">
            <h1>미리보기</h1>
            <div className='form-section px-[16.25px] py-[16.25px] rounded-[5px]'>
                {/* MARK: - 이미지 */}
                <div className="relative w-full aspect-square">
                    {formData.fileUrl ? (
                        <Image
                            src={formData.fileUrl}
                            alt={formData.name || '장비 이미지'}
                            fill
                            className="object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-[#F5F5F5] rounded-[5px] flex items-center justify-center">
                            <p className="text-[#AAAAAA] text-[17.5px]">이미지를 업로드하세요</p>
                        </div>
                    )}
                </div>
                {/* MARK: - 제목 */}
                <h2 className='mb-[16.25px] text-[21.25px]'>{formData.name || '장비명을 입력하세요'}</h2>
                
                {/* MARK: - 제조사 및 소개 */}
                <section className='text-[11.25px]'>
                    <p>{"제조사 :"+formData.manufacturer || '제조사를 입력하세요'}</p>
                    <p className='text-[#9F9F9F]'>{formData.description || '설명을 입력하세요'}</p>
                </section>
                {/* MARK: - 상세정보(버튼 아님) */}
                <div className='flex justify-center items-center rounded-[5px] py-1 bg-[#039CB9] text-white text-[21.25px]'>상세정보</div>
            </div>
        </div>
    );
}