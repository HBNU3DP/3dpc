'use client';

import { useState, useEffect } from 'react';
import { DocumentFormState } from '../types';
import { Dropdown } from '@/shared/ui/dropdown';
import { InputField } from '@/shared/ui/input';

const docomentType = [
    { value: '논문', label: '논문' },
    { value: '특허', label: '특허' }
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
    // 연도와 월을 별도 관리
    const [year, setYear] = useState<number>(() => {
        if (formData.publishedDate) {
            return new Date(formData.publishedDate).getFullYear();
        }
        return new Date().getFullYear();
    });

    const [month, setMonth] = useState<number>(() => {
        if (formData.publishedDate) {
            return new Date(formData.publishedDate).getMonth() + 1; // 0-based to 1-based
        }
        return new Date().getMonth() + 1;
    });

    // 연도 옵션 생성 (현재 연도부터 과거 10년)
    const currentYear = new Date().getFullYear();
    const yearOptions = Array.from({ length: 11 }, (_, i) => {
        const y = currentYear - i; // 현재 연도부터 과거로
        return { value: y.toString(), label: y.toString() };
    });

    // 월 옵션 생성
    const monthOptions = Array.from({ length: 12 }, (_, i) => {
        const m = i + 1;
        return { value: m.toString(), label: m.toString().padStart(2, '0') };
    });


    const handleYearChange = (value: string) => {
        const newYear = parseInt(value);
        setYear(newYear);
        // yyyy-MM-01 형식으로 저장
        const dateString = `${newYear}-${month.toString().padStart(2, '0')}-01`;
        onUpdatedField('publishedDate', dateString);
    };

    const handleMonthChange = (value: string) => {
        const newMonth = parseInt(value);
        setMonth(newMonth);
        // yyyy-MM-01 형식으로 저장
        const dateString = `${year}-${newMonth.toString().padStart(2, '0')}-01`;
        onUpdatedField('publishedDate', dateString);
    };

    
    useEffect(() => {
        if (!formData.publishedDate) {
            const dateString = `${year}-${month.toString().padStart(2, '0')}-01`;
            onUpdatedField('publishedDate', dateString);
        }
    }, []); 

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
                <section id="doc-title-and-public" className='flex-1 flex gap-[25px]'>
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

                {/* MARK: - 저자 정보 (논문) / 출원인 (특허) */}
                {formData.materialType === '특허' ? (
                    // 특허: 출원인 필드
                    <section id="doc-applicant" className="w-full">
                        <label>출원인 *</label>
                        <InputField
                            placeholder='출원인 이름'
                            value={formData.applicant || ''}
                            onChange={(e) => onUpdatedField('applicant', e.target.value)}
                        />
                    </section>
                ) : (
                    // 논문: 주저자/공저자 필드
                    <section id="doc-authors" className="w-full flex gap-[25px]">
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
                )}

                {/* MARK: - 발행일 및 학술지(논문) / 구분(특허) */}
                <section id="doc-info-publish" className="w-full flex gap-[25px]">
                    <div className='flex-1'>
                        <label>자료 발행일 *</label>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <Dropdown
                                    options={yearOptions}
                                    value={year.toString()}
                                    placeholder="연도"
                                    onChange={handleYearChange}
                                />
                            </div>
                            <div className="flex-1">
                                <Dropdown
                                    options={monthOptions}
                                    value={month.toString()}
                                    placeholder="월"
                                    onChange={handleMonthChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className='flex-1'>
                        {formData.materialType === '특허' ? (
                            // 특허: 구분 필드
                            <>
                                <label>구분</label>
                                <InputField
                                    placeholder='예 : 국내특허, 해외특허'
                                    value={formData.classification || ''}
                                    onChange={(e) => onUpdatedField('classification', e.target.value)}
                                />
                            </>
                        ) : (
                            // 논문: 학술지/기관명 필드
                            <>
                                <label>학술지 / 기관명</label>
                                <InputField
                                    placeholder='예 : Journal of Advanced Manufacturing'
                                    value={formData.publication}
                                    onChange={(e) => onUpdatedField('publication', e.target.value)}
                                />
                            </>
                        )}
                    </div>

                </section>
            </div>
        </>
    );
}