
'use client';

import { useState } from "react";
import { InputField } from "@/src/shared/ui/input";
import { EducationFormState } from "@/src/features/education/types";
import { keyof } from "typescript";

interface Props {
    formData: EducationFormState;
    onUpdateField: (field: keyof EducationFormState, value: any) => void;
}

export function EducationInput({ formData, onUpdateField }: Props) {
    return (
        <>
            <main className="form-section">
                <h1>교육 내용</h1>

                <section id="edu-description">
                    <label className="form-label">교육 설명</label>
                    <InputField 
                        placeholder="교육의 목적, 내용, 주요 성과 등을 상세히 입력해주세요"
                        value={formData.content}
                        onChange={(e) => onUpdateField('content', e.target.value)}
                    />
                </section>

                <div className="flex gap-[25px]">
                    <section id="edu-instructor" className="flex-1">
                        <label className="form-label">강사진</label>
                        <InputField 
                            placeholder="예 : 이종민 교수, 김영수 박사"
                            value={formData.instructor}
                            onChange={(e) => onUpdateField('instructor', e.target.value)}
                        />
                    </section>
                    <section id="edu-location" className="flex-1">
                        <label className="form-label">교육 장소</label>
                        <InputField 
                            placeholder="예 : 한밭대학교 3D프린팅 사업단"
                            value={formData.location}
                            onChange={(e) => onUpdateField('location', e.target.value)}
                        />
                    </section>
                </div>

            </main>
        </>
    );
}
