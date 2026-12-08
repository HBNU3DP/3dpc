'use client';

import { isStorageUrl } from '@/shared/lib/storage-url';
import Image from 'next/image';
import { EquipementForm } from '@/src/features/equipment/types';

interface Props {
    formData: EquipementForm
}

export function EquipPreview({formData}: Props) {
    return (
        <div className="form-section">
            <h1>미리보기</h1>
            <div className='form-section px-[13px] py-[13px] rounded-[4px]'>
                {/* MARK: - 이미지 */}
                <div className="relative w-full aspect-[4/3] bg-white border border-[#EFEFEF] rounded-[12px] overflow-hidden">
                    {formData.fileUrl ? (
                        <Image
                            src={formData.fileUrl}
                            alt={formData.name || '장비 이미지'}
                            fill
                            className="object-contain"
                            unoptimized={isStorageUrl(formData.fileUrl)}
                        />
                    ) : (
                        <div className="w-full h-full bg-[#F5F5F5] flex items-center justify-center">
                            <p className="text-[#AAAAAA] text-[14px]">이미지를 업로드하세요</p>
                        </div>
                    )}
                </div>
                {/* MARK: - 제목 */}
                <h2 className='mb-[13px] text-[17px]'>{formData.name || '장비명을 입력하세요'}</h2>
                
                {/* MARK: - 제조사 및 소개 */}
                <section className='text-[9px]'>
                    <p>{"제조사 :"+formData.manufacturer || '제조사를 입력하세요'}</p>
                    <p className='text-[#9F9F9F]'>{formData.description || '설명을 입력하세요'}</p>
                </section>
                {/* MARK: - 상세정보(버튼 아님) */}
                <div className='flex justify-center items-center rounded-[4px] py-1 bg-[#039CB9] text-white text-[17px]'>상세정보</div>
            </div>
        </div>
    );
}