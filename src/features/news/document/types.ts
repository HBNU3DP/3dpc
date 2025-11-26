import { ResearchMaterial } from '@/types/index';

// TITLE: 연구자료 폼 dto 정의

export interface DocumentFormState {
    materialType: ResearchMaterial["materialType"] | null //자료유형
    title: string;
    firstAuthor: string;
    coAuthors?: string[];
    publishedDate: string;
    publication: string;
    summary: string;
    contents?: string;
    doi?: string;
    issn?: string;
    pageCount?: number;
    attachmentFiles: File[]; // 첨부 파일 (여러 개)
    attachmentUrls?: string[]; // s3용

    publishStatus: 'draft' | 'published' | 'private'; // 게시 상태
    relatedProject?: string
    fundingAgency?: string
    resourceLink?: string
    additionalNotes?: string
}

export const initialDocumentForm: DocumentFormState = {
    materialType: '논문',
    title: '',
    firstAuthor: '',
    coAuthors: [],
    publishedDate: '',
    publication: '',
    summary: '',
    contents: '',
    doi: '',
    issn: '',
    pageCount: undefined,
    attachmentFiles: [],
    attachmentUrls: [],
    publishStatus: 'published',
    relatedProject: '',
    fundingAgency: '',
    resourceLink: '',
    additionalNotes: ''
}

// MARK: - API 필드명으로 변환
export function toApiPayload(formData: DocumentFormState) {
    return {
        type: 'research' as const,
        title: formData.title,
        publishStatus: formData.publishStatus,
        materialType: formData.materialType,
        firstAuthor: formData.firstAuthor,
        coAuthors: formData.coAuthors || [],
        publication: formData.publication,
        publishedDate: formData.publishedDate,
        summary: formData.summary,
        contents: formData.contents,
        doi: formData.doi,
        issn: formData.issn,
        pageCount: formData.pageCount,
        relatedProject: formData.relatedProject,
        fundingAgency: formData.fundingAgency,
        resourceLink: formData.resourceLink,
        additionalNotes: formData.additionalNotes,
        fileUrl: formData.attachmentUrls?.[0]
    }
}

// MARK: - 역변환
export function fromApiResponse(data: ResearchMaterial): DocumentFormState {
    return {
        materialType: data.materialType,
        title: data.title,
        firstAuthor: data.firstAuthor,
        coAuthors: data.coAuthors,
        publishedDate: data.publishedDate,
        publication: data.publication,
        summary: data.summary,
        contents: data.contents,
        doi: data.doi,
        issn: data.issn,
        pageCount: data.pageCount,
        attachmentFiles: [],
        attachmentUrls: data.fileUrl ? [data.fileUrl] : [],
        publishStatus: data.publishStatus,
        relatedProject: data.relatedProject,
        fundingAgency: data.fundingAgency,
        resourceLink: data.resourceLink,
        additionalNotes: data.additionalNotes
    }
}
