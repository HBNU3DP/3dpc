// TITLE: 언론보도 폼 dto

import { Press } from '@/types/index';

export interface PressFormState {
    title: string;
    mediaName: string; // 언론사
    publishDate: string // 보도일자
    journalistName: string; // 기자명
    originalUrl: string // 원문 링크
    summary?: string; // 요약 내용
    content?: string; // 기사 내용
    imageUrl?: string; // 이미지 URL
    imageFile: File | null; // 이미지 파일

    // MARK: 게시 설정
    tags: string; // 태그
    publishStatus: 'draft' | 'published' | 'private'; // 게시 상태
}

export const InitializePressForm:PressFormState = {
    title: '',
    mediaName: '',
    publishDate: '',
    journalistName: '',
    originalUrl: '',
    summary: '',
    content: '',
    imageUrl: '',
    imageFile: null,

    tags: '',
    publishStatus: 'published',
}


// MARK: - API 필드명으로 변환
export function toApiPayload(form:PressFormState) {
    return {
        type: 'press' as const,
        title: form.title,
        publishDate: form.publishDate,
        mediaName: form.mediaName,
        journalistName: form.journalistName,
        sourceUrl: form.originalUrl,
        summary: form.summary,
        content: form.content,
        imageUrl: form.imageUrl,
        tags: form.tags.split(',').map(t => t.trim()).filter(t => t),
        publishStatus: form.publishStatus
    }
}

// MARK: - 역변환
export function fromApiPayload(press: Press): PressFormState {
    return {
        title: press.title,
        mediaName: press.mediaName,
        publishDate: press.publishDate,
        journalistName: press.journalistName,
        originalUrl: press.sourceUrl,
        summary: press.summary || '',
        content: press.content || '',
        imageUrl: press.imageUrl || '',
        imageFile: null,
        tags: press.tags?.join(', ') || '',
        publishStatus: press.publishStatus
    };
}