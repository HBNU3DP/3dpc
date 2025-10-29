import { Activity } from '@/types/index';


export interface ActivityFormState {
    author: string;
    title: string;
    date: string; // 활동일자
    location: string;
    content: string;

    mainImage: string; // 메인 이미지
    subImages: string[]; // 추가 이미지(limit: 5 )

    isPublic: boolean;
    isImportant: boolean;
    isPinned: boolean;
}

// MARK: - 초기화
export const initialActivityFrom: ActivityFormState = {
    author: "",
    title: '',
    date: '',
    location: '',
    content: '',

    mainImage: '',
    subImages: [],

    isPublic: true,
    isImportant: false,
    isPinned: false,
}


// MARK: api 필드명으로 변환
export function toApiPayload(form: ActivityFormState, status: 'draft' | 'published') {
    return {
        type: 'activity' as const,
        author: form.author,
        activityDate: form.date,
        location: form.location,
        mainImageUrl: form.mainImage,
        additionalImages: form.subImages,
        status: status
    };
}

// MARK: 역변환
export function fromApiPayload(activity: Activity) {
    return {
        author: activity.author,
        title: activity.title,
        date: activity.activityDate,
        location: activity.location,
        content: activity.content,

        mainImage: activity.mainImageUrl,
        subImages: activity.additionalImages,
        isPublic: activity.isPublic,
        isImportant: activity.isImportant,
        isPinned: activity.isPinned
    };
}

