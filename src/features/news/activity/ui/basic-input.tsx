'use client';

import { ActivityFormState } from "../types";
import { InputField } from '@/shared/ui/input';
import { Calendar } from '@/shared/ui/calendar';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Popover } from '@/shared/ui/popover';
import { PopoverContent, PopoverTrigger } from "@radix-ui/react-popover";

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
                        <Popover>
                            <PopoverTrigger asChild>
                                <button className="relative input-filed flex justify-between items-center">
                                    <span>
                                        {formData.date ? format(formData.date ,'yyyy-MM-dd') : '연도 - 월 - 일'}
                                    </span>
                                    <div className="relative aspect-[13.5/15] w-[13.5px]">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                            <path d="M1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H2.25V0.75C2.25 0.5375 2.32188 0.359375 2.46563 0.215625C2.60938 0.071875 2.7875 0 3 0C3.2125 0 3.39062 0.071875 3.53438 0.215625C3.67813 0.359375 3.75 0.5375 3.75 0.75V1.5H9.75V0.75C9.75 0.5375 9.82188 0.359375 9.96563 0.215625C10.1094 0.071875 10.2875 0 10.5 0C10.7125 0 10.8906 0.071875 11.0344 0.215625C11.1781 0.359375 11.25 0.5375 11.25 0.75V1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V6H1.5V13.5Z" fill="#1C1B1F"/>
                                        </svg>
                                    </div>
                                </button>
                                
                            </PopoverTrigger>
                            <PopoverContent>
                                <Calendar
                                    mode="single"
                                    selected={formData.date ? new Date(formData.date) : undefined}
                                    onSelect={(date) => {
                                        onUpdateField('date', date ? format(date, 'yyyy-MM-dd') : '');
                                    }}
                                    locale={ko}
                                    modifiersStyles={{
                                        today: {
                                            backgroundColor: 'transparent',
                                        }
                                    }}
                                />
                            </PopoverContent>
                        </Popover>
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