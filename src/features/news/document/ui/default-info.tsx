'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { Calendar } from '@/shared/ui/calendar';
import { DocumentFormState } from '../types';
import { Dropdown } from '@/shared/ui/dropdown';
import { InputField } from '@/shared/ui/input';

const docomentType = [
    { value: '논문', label: '논문' },
    { value: '특허', label: '특허'}
]

const publicOptions = [
    { value: 'published', label: '공개' },
    { value: 'private', label: '비공개' }
]

interface Props {
    formData: DocumentFormState;
    onUpdatedField: (field: keyof DocumentFormState, value: any) => void;
}

export function DefaultInfo({ formData, onUpdatedField }: Props) {
    const [publishDate, setPublishDate] = useState<Date | undefined>(
        formData.publishedDate ? new Date(formData.publishedDate) : undefined
    ); // 발행일 상태

    return (
        <>
            <div className="form-section">
                <h1>기본 정보</h1>
                <section id="doc-type">
                    <label>자료 유형*</label>
                    <Dropdown
                        options={docomentType}
                        value={formData.materialType}
                        placeholder="자료 유형을 선택하세요"
                        onChange={(value) => onUpdatedField('materialType', value)}
                    />
                </section>

                {/* MARK: 제목 및 공개여부 */}
                <section id="doc-title-and-public" className='flex-1 flex gap-[31.25px]'>
                    <div className='flex-1'>
                        <label>제목 *</label>
                        <InputField
                            placeholder='연구자료의 제목을 입력하세요'
                            value={formData.title}
                            onChange={(e) => onUpdatedField('title', e.target.value)}
                        />
                    </div>

                    <div className='flex-1'>
                        <label>공개 여부 *</label>
                        <Dropdown
                            options={publicOptions}
                            value={formData.publishStatus}
                            placeholder="공개 여부를 선택하세요"
                            onChange={(value) => onUpdatedField('publishStatus', value)}
                        />
                    </div>
                </section>

                {/* MARK: - 저자 정보 */}
                <section id="doc-authors" className="w-full flex gap-[31.25px]">
                    {/* MARK: 주저자 */}
                    <div className='flex-1'>
                        <label>주저자 *</label>
                        <InputField
                            placeholder='주 저자 이름'
                            value={formData.firstAuthor}
                            onChange={(e) => onUpdatedField('firstAuthor', e.target.value)}
                        />
                    </div>

                    {/* MARK: 공저자 */}
                    <div className='flex-1'>
                        <label>공저자</label>
                        <InputField
                            placeholder='공저자 이름 (쉼표로 구분)'
                            value={formData.coAuthors?.join(', ') || ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                // 입력값을 ", "로 분리 (표시 형식과 동일하게)
                                const authors = value.split(', ');
                                onUpdatedField('coAuthors', authors);
                            }}
                            onBlur={(e) => {
                                // blur 시점에 trim 처리하여 정리
                                const value = e.target.value;
                                if (!value.trim()) {
                                    onUpdatedField('coAuthors', []);
                                    return;
                                }
                                // 쉼표 기준으로 분리하고 trim
                                const authors = value.split(',').map(s => s.trim()).filter(s => s);
                                onUpdatedField('coAuthors', authors);
                            }}
                        />
                    </div>
                </section>

                <section id="doc-info-publish" className="w-full flex gap-[31.25px]">
                    <div className='flex-1'>
                        <label>자료 발행일 *</label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <button className="relative input-filed flex justify-between items-center">
                                    <span>
                                        {publishDate ? format(publishDate, 'yyyy-MM-dd') : '연도 - 월 - 일'}
                                    </span>

                                    <div className="relative aspect-[13.5/15] w-[16.875px]">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                            <path d="M12.25 1.5H11.375V0.625C11.375 0.458333 11.3177 0.317708 11.2031 0.203125C11.0885 0.0885417 10.9479 0.03125 10.7812 0.03125C10.6146 0.03125 10.474 0.0885417 10.3594 0.203125C10.2448 0.317708 10.1875 0.458333 10.1875 0.625V1.5H3.0625V0.625C3.0625 0.458333 3.00521 0.317708 2.89062 0.203125C2.77604 0.0885417 2.63542 0.03125 2.46875 0.03125C2.30208 0.03125 2.16146 0.0885417 2.04688 0.203125C1.93229 0.317708 1.875 0.458333 1.875 0.625V1.5H1C0.729167 1.5 0.494792 1.59896 0.296875 1.79688C0.0989583 1.99479 0 2.22917 0 2.5V13.5C0 13.7708 0.0989583 14.0052 0.296875 14.2031C0.494792 14.401 0.729167 14.5 1 14.5H12.25C12.5208 14.5 12.7552 14.401 12.9531 14.2031C13.151 14.0052 13.25 13.7708 13.25 13.5V2.5C13.25 2.22917 13.151 1.99479 12.9531 1.79688C12.7552 1.59896 12.5208 1.5 12.25 1.5ZM12.0625 13.3125H1.1875V5.5H12.0625V13.3125Z" fill="#1C1B1F"/>
                                        </svg>
                                    </div>
                                </button>
                            </PopoverTrigger>

                            <PopoverContent className='w-auto p-0' align='start'>
                                <Calendar
                                    mode='single'
                                    selected={publishDate}
                                    onSelect={(date) => {
                                        setPublishDate(date);
                                        onUpdatedField('publishedDate', date ? format(date, 'yyyy-MM-dd') : '');
                                    }}
                                    locale={ko}
                                    modifiersStyles={{
                                        today: {
                                            backgroundColor: 'transparent',
                                        }
                                    }}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    <div className='flex-1'>
                        <label>학술지 / 기관명</label>
                        <InputField
                            placeholder='예 : Journal of Advanced Manufacturing'
                            value={formData.publication}
                            onChange={(e) => onUpdatedField('publication', e.target.value)}
                        />
                    </div>

                </section>
            </div>
        </>
    );
}