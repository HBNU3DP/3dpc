'use client';

import { ActivityFormState } from "../types";
import Dropdown from "@/shared/ui/dropdown";




// TODO: utils로 분리 가능할 듯
const publicOptions = [
    { value: 'open', label: '공개' },
    { value: 'close', label: '비공개' },
]

// TODO: utils로 분리 가능할 듯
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

                <section id='activity-isPublic'>
                    <label className="form-label">공개 여부</label>
                    <Dropdown
                        options={publicOptions}
                        value={formData.isPublic ? 'open' : 'close'}
                        onChange={(value) => onUpdateField('isPublic', value)}
                    />
                </section>



                {/* MARK: 체크박스 2개 */}
                <section id='activity-checkboxes' className='flex gap-[25px]'>
                    {/* 중요 게시물 */}
                    <div className="flex gap-[5px] items-center justify-center">
                        <input
                            type="checkbox"
                            checked={formData.isImportant}
                            onChange={(e) => onUpdateField('isImportant',e.target.checked)}
                        />
                        <label className="form-label mb-[0px]">중요 게시물로 설정</label>
                    </div>

                    {/* 메인 페이지 노출 */}
                    <div className="flex gap-[5px] items-center justify-center">
                        <input
                            type="checkbox"
                            checked={formData.isPinned}
                            onChange={(e) => onUpdateField('isPinned',e.target.checked)}
                        />
                        <label className="form-label mb-[0px]">메인 페이지에 노출</label>
                    </div>
                    
                </section>
            </div>
        </>
    );
}