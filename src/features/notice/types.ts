
import { Notice } from '@/types/index';

// TITLE: 사용자 기반 공지사항 작성 페이지 dto 정의

export type CategoryType = "전체"| '연구활동' | '교육' | '산학협력' | '학술발표'| '장비도입' | '인력양성'

export interface NoticeFormState {
    category: CategoryType;
    isPublic: boolean; // 공개 여부(공개, 비공개)
    title: string;
    isImportant: boolean // 중요 표시 여부
    isPinned: boolean // 상단 고정 여부

    file: File[]; // 파일 첨부 (여러 파일)
    content: string;
    startDate: string; // 게시 시작일
    endDate: string; // 게시 종료일
}

// MARK: - 초기화
export const initialNoticeFormState: NoticeFormState = {
    category: "전체",
    isPublic: true, // 공개 여부(공개, 비공개)
    title: "",
    isImportant: false, // 중요 표시 여부
    isPinned: false, // 상단 고정 여부

    file: [], // 파일 첨부
    content: "",
    startDate: "", // 게시 시작일
    endDate: "" // 게시 종료일
}

// MARK: - API 필드명으로 변환
export function toApiPayload(form: NoticeFormState, status: 'draft' | 'published') {
    return {
        type: 'notice' as const,
        title: form.title,
        content: form.content,
        authorId: localStorage.getItem("userId") || '',
        status: status,
        isPublic: form.isPublic,
        isPinned: form.isPinned,
        isImportant: form.isImportant,
        category: form.category,
        startDate: form.startDate,
        endDate: form.endDate,
    }
}

// MARK: - 역변환
export function fromApiPayload(notice: Notice) {
    return {
        title: notice.title,
        content: notice.content,
        isPublic: notice.isPublic,
        isPinned: notice.isPinned,
        isImportant: notice.isImportant
    }
}
