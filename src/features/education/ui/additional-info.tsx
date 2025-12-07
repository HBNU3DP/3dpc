'use client';

import { useState } from "react";
import { DatePickerPopover } from "@/shared/ui/date-picker-popover";
import { format } from "date-fns";
import { InputField } from "@/shared/ui/input";
import { Switch } from "@/shared/ui/switch";
import { EducationFormState } from "@/features/education/types";

interface Props {
    formData: EducationFormState;
    onUpdateField: (field: keyof EducationFormState, value: any) => void;
}

export function AdditionalInput({ formData, onUpdateField }: Props) {
    const [postDate, setIsPostDate] = useState<Date | undefined>(
        formData.uploadDate ? new Date(formData.uploadDate) : undefined
    );

    return (
        <>
            <main className="form-section">
                <h1>추가 정보</h1>

                <div className="flex gap-[30px] items-start">
                    <section id="post-status" className="flex-1 flex-col items-start">
                        <label className="form-label mb-[18px]">공개 설정</label>
                        <div className="flex gap-2 items-center">
                            <Switch
                                checked={formData.publishStatus === 'published'}
                                onCheckedChange={(checked) => onUpdateField('publishStatus', checked ? 'published' : 'private')}
                            />
                            <p className="text-[#979797] text-[14px] text-light">
                                {formData.publishStatus === 'published' ? '공개' : '비공개'}
                            </p>
                        </div>
                    </section>

                    <section id="post-date" className="flex-1 flex-col items-start">
                        <label className="form-label">게시일 (예약 게시)</label>
                        <DatePickerPopover
                            selected={postDate}
                            onSelect={(date) => {
                                setIsPostDate(date);
                                onUpdateField('uploadDate', date ? format(date, 'yyyy-MM-dd') : '');
                            }}
                        />
                        <p className="text-[12px] text-[#737373] mt-1">
                            미지정 시 즉시 발행됩니다. 예약일 당일 공개 설정이 적용됩니다.
                        </p>
                    </section>
                </div>

                <section id="edu-tags">
                    <label className="form-label">태그</label>
                    <InputField 
                        placeholder="예 : 3D프린팅, 전문교육, 역설계 (쉼표로 구분)"
                        value={formData.tags}
                        onChange={(e) => onUpdateField('tags', e.target.value)}
                    />
                    <p className="text-[14px] text-[#737373]">검색 최적화를 위한 키워드를 입력하세요</p>
                </section>

            </main>
        </>
    )
}
