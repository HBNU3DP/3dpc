import { Education } from "@/types/index";

// TITLE: 교육 폼 dto 정의

export type PublishStatus = 'draft' | 'published' | 'private';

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
        publishStatus: 'published', // 게시 상태 기본값: 공개
        uploadDate: "", // 게시일
        tags: "",
    }


// MARK: - API 필드명으로 변환
export function toApiPayload(form: EducationFormState) {
    return {
        // base
        title: form.title.trim(),
        content: form.content.trim(),
        tags: form.tags.split(',').map(tag => tag.trim()),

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
        publishStatus: form.publishStatus,
        publishDate: form.uploadDate.trim()
    };
}

// MARK: - 역변환
export function fromApiPayload(education: Education): EducationFormState {
    return {
        title: education.title,
        courseName: education.courseName,
        count: education.completionCount.toString(),
        startDate: education.startDate,
        endDate: education.endDate,
        imageUrl: education.imageUrl || '',
        imageFile: null, // File 객체는 null로 초기화

        // MARK: - 교육 내용
        content: education.content,
        instructor: education.instructor,
        location: education.location,

        // MARK: - 추가 정보
        publishStatus: education.publishStatus,
        uploadDate: education.publishDate || '',
        tags: education.tags?.join(',') || '',
    };
}

