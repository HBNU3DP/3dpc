'use client';

import { ActivityFormState } from "../types";
import { Switch } from "@/shared/ui/switch";

interface Props {
    formData: ActivityFormState;
    onUpdateField: (filed: keyof ActivityFormState, value: any) => void;
}

export function ActivityPostSettings({formData, onUpdateField}: Props) {
    return (
        <>
            {/* MARK: 전체 컨테이너 */}
            <div className="form-section">
                <h1>게시 설정</h1>

                <section id='activity-publishStatus'>
                    <label className="form-label mb-[22.5px]">공개 설정</label>
                    <div className="flex gap-2 items-center">
                        <Switch
                            checked={formData.publishStatus === 'published'}
                            onCheckedChange={(checked) => onUpdateField('publishStatus', checked ? 'published' : 'private')}
                        />
                        <p className="text-[#979797] text-[17.5px] text-light">
                            {formData.publishStatus === 'published' ? '공개' : '비공개'}
                        </p>
                    </div>
                </section>
            </div>
        </>
    );
}