'use client';

import type { ChangeEvent, FormEvent } from 'react';
import { PressFormState } from '../types';
import { InputField } from '@/shared/ui/input';
import  Dropdown  from '@/shared/ui/dropdown';
import { Popover, PopoverTrigger, PopoverContent } from '@/shared/ui/popover';
import { Calendar } from '@/shared/ui/calendar';
import { format } from "date-fns";
import { ko } from 'date-fns/locale';

const publicOptions = [
    { value: 'open', label: '공개' },
    { value: 'close', label: '비공개' },
]

interface Props {
    formData: PressFormState;
    onUpdatedField: (filed: keyof PressFormState, value: any) => void;
};


export function PressPostConfig({formData, onUpdatedField}: Props) {
    return (
        <>
            {/* MARK: 전체 컨테이너 */}
            <div className='form-section'>
                <header>
                    <h1>게시 설정</h1>
                </header>

                <main>
                    <section id='press-tags'>
                        <p>태그</p>
                        <InputField 
                            placeholder='태그를 입력하세요 (쉼표로 구분)'
                            value={formData.tags}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdatedField('tags', e.target.value)}
                        />
                        <p>예 : 3D프린팅, 금속, 연구성과</p>
                    </section>

                    <section id='press-public-config'>
                        <p>공개 설정</p>
                        <Dropdown
                            options={publicOptions}
                            defaultValue='open'
                            value={formData.isPublic ? 'open' : 'close'}
                            onChange={(value) => onUpdatedField('isPublic', value === 'open')}
                        />
                    </section>
                    
                    <section id='press-pinned'>
                        <p>게시물 고정 설정</p>
                        <div className='inline-block'>
                            <input
                                type='checkbox'
                                checked={formData.isPinned} // NOTE: 메인 노출 여부
                                onChange={(e) => onUpdatedField('isPinned', e.target.checked)}
                            />
                            <label>메인 페이지 노출</label> 
                        </div>

                        <div>
                            <input
                                type='checkbox'
                                checked={formData.featuredOnHomepage} // NOTE: 상단 고정
                                onChange={(e) => onUpdatedField('featuredOnHomepage', e.target.checked)}
                            />
                            <label>상단 고정</label>
                        </div>
                    </section>


                    <section id='press-reserve-date'>
                        <p>예약 발행</p>

                        <Popover>
                            <PopoverTrigger asChild>
                                {/* TODO: utils로 분리 */}
                                <button className="relative input-filed flex justify-between items-center">
                                    <span>
                                        {formData.scheduledPublishDate ? format(formData.scheduledPublishDate,'yyyy-MM-dd') : '연도 - 월 - 일'}
                                    </span>
                                    
                                    <div className="relative aspect-[13.5/15] w-[13.5px]">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                            <path d="M1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H2.25V0.75C2.25 0.5375 2.32188 0.359375 2.46563 0.215625C2.60938 0.071875 2.7875 0 3 0C3.2125 0 3.39062 0.071875 3.53438 0.215625C3.67813 0.359375 3.75 0.5375 3.75 0.75V1.5H9.75V0.75C9.75 0.5375 9.82188 0.359375 9.96563 0.215625C10.1094 0.071875 10.2875 0 10.5 0C10.7125 0 10.8906 0.071875 11.0344 0.215625C11.1781 0.359375 11.25 0.5375 11.25 0.75V1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V6H1.5V13.5Z" fill="#1C1B1F"/>
                                        </svg>
                                    </div>
                                </button>
                            </PopoverTrigger>
                            
                            {/* TODO: utils로 분리 */}
                            <PopoverContent className='w-auto p-0' align='start'>
                                <Calendar
                                    mode='single'
                                    selected={formData.scheduledPublishDate}
                                    onSelect={(date) => {
                                        onUpdatedField('scheduledPublishDate', date ? format(date, 'yyyy-MM-dd') : '');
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
                </main>
            </div>
        </>
    );
}