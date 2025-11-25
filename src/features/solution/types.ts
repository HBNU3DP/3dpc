import { Application } from '@/types/index';

// TITLE: 산학협력 신청 폼 dto 정의

export interface ApplicaionFormState {
    title: string;
    publishStatus: 'draft' | 'published' | 'private'; // 게시 상태
    summary: string;

    keywords: string;
    partner: string;

    startDate: string;
    endDate: string;

    content: string;
    imageUrl: string;
    imageFile: File | null;
}


export const InitializeApplicationForm: ApplicaionFormState = {
    title: '',
    publishStatus: 'published',
    summary: '',
    keywords: '',
    partner: '',

    startDate: '',
    endDate: '',

    content: '',
    imageUrl: '',
    imageFile: null,
}

// MARK: - API 필드명으로 변환
export function toApiPayload(form: ApplicaionFormState, status: 'draft' | 'publish') {
    return {
        type: 'application' as const,
        title: form.title,
        content: form.content,
        publishStatus: form.publishStatus,
        keywords: form.keywords.split(',').map(k => k.trim()).filter(k => k),
        introduction: form.summary,
        partner: form.partner,
        startDate: form.startDate,
        endDate: form.endDate,
        imageUrl: form.imageUrl,
    }
}


// MARK: - 역변환
export function fromApiPayload(application: Application): ApplicaionFormState {
    return {
        title: application.title,
        publishStatus: application.publishStatus,
        summary: application.introduction,
        keywords: application.keywords.join(', '),
        partner: application.partner,

        startDate: application.startDate,
        endDate: application.endDate,

        content: application.content,
        imageUrl: application.imageUrl,
        imageFile: null,
    };
}

export const initialApplicationFormState = InitializeApplicationForm;
