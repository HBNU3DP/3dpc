
import { Notice } from '@/types/index';

// TITLE: 사용자 기반 공지사항 작성 페이지 dto 정의

export type CategoryType = '연구활동' | '교육' | '산학협력' | '학술발표'| '장비도입' | '인력양성'

export interface NoticeFormState {
    category: CategoryType;
    publishStatus: 'draft' | 'published' | 'private'; // 게시 상태
    title: string;
    file: File[]; // 파일 첨부 (여러 파일)
    content: string;
    startDate: string; // 게시 시작일
    endDate: string; // 게시 종료일
}

// MARK: - 초기화
export const initialNoticeFormState: NoticeFormState = {
    category: "연구활동",
    publishStatus: 'published',
    title: "",
    file: [],
    content: "",
    startDate: "",
    endDate: ""
}

// MARK: - API 필드명으로 변환
export function toApiPayload(form: NoticeFormState, status: 'draft' | 'published') {
    return {
        type: 'notice' as const,
        title: form.title,
        content: form.content,
        authorId: localStorage.getItem("userId") || '',
        publishStatus: status,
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
    }
}
