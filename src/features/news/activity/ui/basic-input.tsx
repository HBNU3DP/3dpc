'use client';

import { ActivityFormState } from "../types";
import { InputField } from '@/shared/ui/input';
import { DatePickerPopover } from '@/shared/ui/date-picker-popover';
import { format } from 'date-fns';

interface Props {
    formData: ActivityFormState;
    onUpdateField: (filed: keyof ActivityFormState, value: any) => void;
};

export function BasicInput({ formData, onUpdateField}: Props) {
    return (
        <>
            {/* MARK: 전체 컨테이너 */}
            <div className="form-section">
                <h1>기본 정보</h1>

                <section id='activity-author'>
                    <label className="form-label">작성자 *</label>
                    <InputField
                        placeholder="작성자 이름을 입력하세요"
                        value={formData.author}
                        onChange={(e) => onUpdateField('author',e.target.value)}
                    />
                </section>

                <section id='activity-title'>
                    <label className="form-label">제목 *</label>
                    <InputField
                        placeholder="활동 제목을 입력하세요"
                        value={formData.title}
                        onChange={(e) => onUpdateField('title', e.target.value)}
                    />
                </section>


                <div className="grid grid-cols-2 gap-[25px]">
                    <section id='activity-date'>
                        <label>활동 일시 *</label>
                        <DatePickerPopover
                            selected={formData.date ? new Date(formData.date) : undefined}
                            onSelect={(date) => {
                                onUpdateField('date', date ? format(date, 'yyyy-MM-dd') : '');
                            }}
                        />
                    </section>

                    <section id='activity-location' className="flex-1">
                        <label>활동 장소 *</label>
                        <InputField
                            placeholder="활동이 진행된 장소를 입력하세요"
                            value={formData.location}
                            onChange={(e) => onUpdateField('location', e.target.value)}
                        />
                    </section>
                </div>


            </div>
        </>
    );
}