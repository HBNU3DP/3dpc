
'use client';

import { useState } from "react";
import { Calendar } from "../../../shared/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../../shared/ui/popover";
import { format } from "date-fns";
import { ko } from 'date-fns/locale';
import { InputField } from "@/src/shared/ui/input";
import { Switch } from "@/shared/ui/switch";
import Dropdown from "@/shared/ui/dropdown";
import { EducationFormState } from "@/src/features/education/types";

const courseOptions = [
    { value: 'open', label: '공개' },
    { value: 'close', label: '비공개' },
]

interface Props {
    formData: EducationFormState;
    onUpdateField: (field: keyof EducationFormState, value: any) => void;
}

export function AdditionalInput({ formData, onUpdateField }: Props) {
    const [dateOpen, setIsDateOpen] = useState<boolean>(false);
    const [postDate, setIsPostDate] = useState<Date | undefined>(
        formData.uploadDate ? new Date(formData.uploadDate) : undefined
    );

    return (
        <>
            <main className="form-section">
                <h1>추가 정보</h1>

                <div className="flex gap-[30px] items-start">
                    <section id="post-status" className="flex-1 flex-col items-start">
                        <label className="form-label">게시 상태</label>
                        <Dropdown
                            options={courseOptions}
                            value={formData.publishStatus || 'open'}
                            onChange={(value) => onUpdateField('publishStatus', value)}
                        />
                    </section>

                    <section id="recommand-post" className="flex-1 flex-col items-start">
                        <label className="form-label mb-[18px]">추천 게시물</label>
                        <div className="flex gap-2 items-center">
                            <Switch 
                                className="bg-primary-500"
                                checked={formData.isFeatured}
                                onCheckedChange={(checked) => onUpdateField('isFeatured', checked)}
                            />
                            <p className="text-[#979797] text-[14px] text-light">메인에 노출</p>
                        </div>
                    </section>
                    
                    <section id="post-date" className="flex-1 flex-col items-start">
                        <label className="form-label">게시일</label>
                        <Popover
                            open={dateOpen}
                            onOpenChange={setIsDateOpen}
                        >
                            <PopoverTrigger asChild>
                                <button className="relative input-filed flex justify-between items-center">
                                    <span>
                                        {postDate ? format(postDate,'yyyy-MM-dd') : '연도 - 월 - 일'}
                                    </span>
                                    
                                    <div className="relative aspect-[13.5/15] w-[13.5px]">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                            <path d="M1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H2.25V0.75C2.25 0.5375 2.32188 0.359375 2.46563 0.215625C2.60938 0.071875 2.7875 0 3 0C3.2125 0 3.39062 0.071875 3.53438 0.215625C3.67813 0.359375 3.75 0.5375 3.75 0.75V1.5H9.75V0.75C9.75 0.5375 9.82188 0.359375 9.96563 0.215625C10.1094 0.071875 10.2875 0 10.5 0C10.7125 0 10.8906 0.071875 11.0344 0.215625C11.1781 0.359375 11.25 0.5375 11.25 0.75V1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V6H1.5V13.5Z" fill="#1C1B1F"/>
                                        </svg>
                                    </div>
                                </button>
                            </PopoverTrigger>

                            <PopoverContent className='w-auto p-0' align='start'>
                                <Calendar
                                    mode='single'
                                    selected={postDate}
                                    onSelect={(date) => {
                                        setIsPostDate(date);
                                        onUpdateField('uploadDate', date ? format(date, 'yyyy-MM-dd') : '');
                                    }}
                                    locale={ko}
                                    modifiersStyles={{
                                        today: {
                                            backgroundColor: 'transparent',
                                        }
                                    }}
                                    initialFocus />
                            </PopoverContent>
                        </Popover>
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
