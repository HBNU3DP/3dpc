import { Activity } from '@/types/index';

// TITLE: 활동 폼 dto 정의

export interface ActivityFormState {
    author: string;
    title: string;
    date: string; // 활동일자
    location: string;
    content: string;

    mainImageUrl: string; // 메인 이미지
    mainImageFile: File | null; // 메인 이미지
    subImageUrls: string[]; // 추가 이미지(limit: 5 )
    subImageFiles: File[]

    publishStatus: 'draft' | 'published' | 'private'; // 게시 상태
}

// MARK: - 초기화
export const initialActivityFrom: ActivityFormState = {
    author: "",
    title: '',
    date: '',
    location: '',
    content: '',

    mainImageUrl: '',
    mainImageFile: null,
    subImageUrls: [],
    subImageFiles: [],

    publishStatus: 'published',
}


// MARK: - API 필드명으로 변환
export function toApiPayload(form: ActivityFormState, status: 'draft' | 'published') {
    return {
        type: 'activity' as const,
        author: form.author,
        activityDate: form.date,
        location: form.location,
        mainImageUrl: form.mainImageUrl,
        additionalImages: form.subImageUrls,
        status: status
    };
}

// MARK: - 역변환
export function fromApiPayload(activity: Activity) {
    return {
        author: activity.author,
        title: activity.title,
        date: activity.activityDate,
        location: activity.location,
        content: activity.content,

        mainImageUrl: activity.mainImageUrl,
        subImageUrls: activity.additionalImages,
        publishStatus: activity.publishStatus
    };
}

