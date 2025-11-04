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
    imageUrl?: string[]; // 이미지 업로드
    imageFile: File | null; // 이미지 파일

    // MARK: 게시 설정
    tags: string; // 태그
    isPublic: boolean; // 공개 설정
    isPinned: boolean; // 매인페이지 노출
    featuredOnHomepage: boolean; // NOTE: 상단 고정
    scheduledPublishDate?: string; // 예약 발행 일자
}

export const InitializePressForm:PressFormState = {
    title: '',
    mediaName: '',
    publishDate: '',
    journalistName: '',
    originalUrl: '',
    summary: '',
    content: '',
    imageUrl: [],
    imageFile: null,

    tags: '',
    isPublic: true,
    isPinned: false,
    featuredOnHomepage: false,
    scheduledPublishDate: '',
}


// MARK: api 필드로 변경
export function toApiPayload(form:PressFormState , status: 'draft' | 'published') {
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
        featuredOnHomepage: form.featuredOnHomepage,
        scheduledPublishDate:form.scheduledPublishDate,
        tags: form.tags.split(','),
        isPublic: form.isPublic,
        isPinned: form.isPinned,
        status: status
    }
}



// MARK: 역변환
export function fromApiPayload(press: Press) {
    return {
        title: press.title,
        mediaName: press.mediaName,
        publishDate: press.publishDate,
        journalistName: press.journalistName,
        originalUrl: press.sourceUrl,
        summary: press.summary,
        content: press.content,
        imageUrl: press.imageUrl,

        tags: press.tags.join(','),
        isPublic: press.isPublic,
        isPinned: press.isPinned,
        featuredOnHomepage: press.featuredOnHomepage,
        scheduledPublishDate: press.scheduledPublishDate,
    };
}