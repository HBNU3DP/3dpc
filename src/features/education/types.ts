import { Education } from "@/types/index";


export type PublishStatus = 'open' | 'close' | 'archived';

// FIXME: isFeatured 삭제(= 메인 노출 여부)
export type EducationFormState = {
    // MARK: - 기본 정보
    title: string; //교육 제목
    courseName: string; // 교육. 과정
    count: string; // 수료 인원
    startDate: string; // 교육 시작일
    endDate: string; // 교육 종료일
    imageUrl: string // 이미지 URL (S3 업로드 후)
    imageFile: File | null; // 이미지 파일 (로컬 선택)

    // MARK: - 교육 내용
    content: string; //교육
    instructor: string; //강사명
    location: string; //교육 장소

    // MARK: - 추가 정보
    publishStatus: PublishStatus | null; // 공개, 비공개, 임시저장
    isFeatured: boolean; // 메인 노출(기본: false = 미추천)
    uploadDate: string; // 게시일
    tags: string;
}

export const initialFormState: EducationFormState = {
        // MARK: - 기본 정보
        title: "", //교육 제목
        courseName: "", // 교육. 과정
        count: "", // 수료 인원
        startDate: "", // 교육 시작일
        endDate: "", // 교육 종료일
        imageUrl: "", // 이미지 URL
        imageFile: null, // 이미지 파일

        // MARK: - 교육 내용
        content: "", //교육
        instructor: "", //강사명
        location: "", //교육 장소

        // MARK: - 추가 정보
        publishStatus: null, // 게시 상태(기본: true = 게시)
        isFeatured: false, // 추천 게시물 여부(기본: false = 미추천)
        uploadDate: "", // 게시일
        tags: "",
    }


// TODO: 폼 검증 함수 구현

// MARK: API 필드명으로 변환
export function toApiPayload(form: EducationFormState) {
    return {
        // base
        title: form.title.trim(),
        content: form.content.trim(),
        tags: form.tags.split(',').map(tag => tag.trim()),
        isPublic: form.publishStatus === 'open',

        // 교육 전용
        type: 'education' as const,
        courseId: crypto.randomUUID(),
        courseName: form.courseName.trim(),
        completionCount: parseInt(form.count) || 0,
        startDate: form.startDate.trim(),
        endDate: form.endDate.trim(),
        instructor: form.instructor.trim(),
        location: form.location.trim(),
        imageUrl: form.imageUrl.trim(), 
        publishStatus: form.publishStatus, // NOTE: 게시 상태 - 중복임(삭제)
        isFeatured: form.isFeatured,
        publishDate: form.uploadDate.trim()
    };
}

// MARK: 역변환
export function fromApiPayload(education: Education) {
    return {
        title: education.title,
        courseName: education.courseName,
        count: education.completionCount.toString(),
        startDate: education.startDate,
        endDate: education.endDate,
        imageUrl: education.imageUrl,

        // MARK: - 교육 내용
        content: education.content,
        instructor: education.instructor,
        location: education.location,

        // MARK: - 추가 정보
        publishStatus: education.publishStatus,
        isFeatured: education.isFeatured, 
        uploadDate: education.publishDate,
        tags: education.tags.join(','),
    };
}

