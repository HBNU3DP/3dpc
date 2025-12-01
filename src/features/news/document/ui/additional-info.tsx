'use client';

import { DocumentFormState } from '../types';
import { InputField } from '@/shared/ui/input';

interface Props {
    formData: DocumentFormState;
    onUpdatedField: (field: keyof DocumentFormState, value: any) => void;

}

export function AdditionalInfo({ formData, onUpdatedField }: Props) {
    return (
        <div className='form-section'>
            <h1>추가 정보</h1>

            <div className='flex-1 flex gap-[31.25px]'>
                <section id="doc-related-projects" className='flex-1'>
                    <label>관련 프로젝트</label>
                    <InputField
                        placeholder='관련 연구 프로젝트명'
                        value={formData.relatedProject}
                        onChange={(e) => onUpdatedField('relatedProject', e.target.value)}
                    />
                </section>
                <section id="doc-funding-agency" className='flex-1'>
                    <label>지원 기관</label>
                    <InputField
                        placeholder='연구비 지원기관'
                        value={formData.fundingAgency}
                        onChange={(e) => onUpdatedField('fundingAgency', e.target.value)}
                    />
                </section>
            </div>

            <section id="doc-urls" className='flex-1'>
                <label>연구 성과 링크</label>
                <InputField
                    placeholder='https://example.com'
                    value={formData.resourceLink}
                    onChange={(e) => onUpdatedField('resourceLink', e.target.value)}
                />
            </section>

            <section id="doc-add-description" className='flex-1'>
                <label>추가 설명</label>
                <textarea
                    placeholder='기타 특이사항이나 추가 설명이 있으면 입력해주세요'
                    className='w-full aspect-[1060/94] resize-none min-h-[117.5px] input-filed'
                    value={formData.additionalNotes}
                    onChange={(e) => onUpdatedField('additionalNotes', e.target.value)}
                />
            </section>
        </div>
    );
}