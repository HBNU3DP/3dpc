'use client';

import { format } from "path";
import { ActivityFormState } from "../types";

interface Props {
    formData: ActivityFormState;
    onUpdateField: (filed: keyof ActivityFormState, value: any) => void;

}
export function ActivityContents({ formData, onUpdateField}: Props) {
    return (
        <>
            {/* MARK: 전체 컨테이너 */}
            <div className="form-section">
                <h1>내용 작성</h1>

                <section id='activity-contents'>
                    <textarea
                        placeholder="어떤 활동이었는지, 참여자는 누구인지, 어떤 성과가 있었는지 등을 포함한 활동의 상세 내용을 작성해주세요"
                        className="input-filed h-[375px] resize-none"
                        minLength={50}
                        value={formData.content}
                        onChange={(e) => onUpdateField('content',e.target.value)}
                    />
                    {/* TODO:  */}
                    <p className="text-[17.5px] text-[#737373]">최소 50자 이상 작성해주세요</p>
                </section>
            </div>
        </>
    );
}