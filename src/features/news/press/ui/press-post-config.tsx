'use client';

import type { ChangeEvent } from 'react';
import { PressFormState } from '../types';
import { InputField } from '@/shared/ui/input';
import { Switch } from '@/shared/ui/switch';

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
                        <label className="form-label">태그</label>
                        <InputField
                            placeholder='태그를 입력하세요 (쉼표로 구분)'
                            value={formData.tags}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdatedField('tags', e.target.value)}
                        />
                        <p className="text-[15px] text-[#AAAAAA] mt-1">예 : 3D프린팅, 금속, 연구성과</p>
                    </section>

                    <section id='press-public-config'>
                        <label className="form-label mb-[22.5px]">공개 설정</label>
                        <div className="flex gap-2 items-center">
                            <Switch
                                checked={formData.publishStatus === 'published'}
                                onCheckedChange={(checked) => onUpdatedField('publishStatus', checked ? 'published' : 'private')}
                            />
                            <p className="text-[#979797] text-[17.5px] text-light">
                                {formData.publishStatus === 'published' ? '공개' : '비공개'}
                            </p>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}