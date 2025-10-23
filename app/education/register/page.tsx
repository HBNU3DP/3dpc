'use client';

import { HeroBackground } from "@/widgets/hero-background";
import BasicInput from "@/src/features/education/ui/basic-input";
import { EducationInput } from "@/src/features/education/ui/education-contents";
import { AdditionalInput } from "@/src/features/education/ui/additional-info";
import Button from '@/shared/ui/button';




export default function EducationRegister() {

    return (
        <>
            {/* MARK: - 페이지 타이틀 */}
            <header>
                <HeroBackground 
                    title="교육 및 지원"
                    description="3D프린팅 전문인력 양성과 기업 지원을 통해 산업 생태계 발전에 기여합니다"
                />
                <p className="section-title-en mt-[25px]">MANAGEMENT</p>
                <h1 className="section-title-ko">교육 등록 및 관리</h1>
                <p className="section-description">교육 사진 및 내용을 등록하고 관리합니다.</p>
            </header>

            <main className="flex flex-col gap-[25px]">
                {/* MARK: - 기본 정보 위젯*/}
                <BasicInput />

                {/* MARK: - 교육 내용 위젯*/}
                <EducationInput />

                {/* MARK: - 추가 정보 위젯*/}
                <AdditionalInput />
            </main>

            
            <footer className="flex gap-[26px] justify-end mt-[25px] mb-[85px]">
                {/* MARK: - 버튼 위젯 */}
                <Button status="cancle">취소</Button>
                <Button status="saveDraft">임시저장</Button>
                <Button status="create">게시하기</Button>
            </footer>

        </>
    );
}