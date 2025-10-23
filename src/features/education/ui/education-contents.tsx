'use client';

import { useState } from "react";
import { InputField } from "@/src/shared/ui/input";

export function EducationInput() {
    const [description, setIsDescription] = useState<string>('');
    const [instructor, setIsInstructor] = useState<string>('');
    const [location, setIsLocation] = useState<string>('');

    return (
        <>
            <main className="form-section">
                <h1>교육 내용</h1>

                <section id="edu-description" className="flex flex-col gap-[9px]">
                    <label>교육 설명</label>
                    <InputField placeholder="교육의 목적, 내용, 주요 성과 등을 상세히 입력해주세요"/>

                </section>

                <div className="flex gap-[25px]">
                    <section id="edu-instructor" className="flex-1 flex flex-col gap-[9px]">
                        <label>강사진</label>
                        <InputField placeholder="예 : 이종민 교수, 김영수 박사"/>

                    </section>
                    <section id="edu-location" className="flex-1 flex flex-col gap-[9px]">
                        <label>교육 장소</label>
                        <InputField placeholder="예 : 한밭대학교 3D프린팅 사업단"/>
                    </section>
                </div>

            </main>
        </>
    );
}