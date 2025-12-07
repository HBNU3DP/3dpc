import { ResearchMaterial } from '@/types/index';

// TITLE: 연구자료 폼 dto 정의

export interface DocumentFormState {
    materialType: ResearchMaterial["materialType"] | null //자료유형
    title: string;
    // 논문 전용 필드
    firstAuthor: string;
    coAuthors?: string[];
    publication: string;
    doi?: string;
    issn?: string;
    pageCount?: number;
    // 특허 전용 필드
    applicant?: string; // 출원인
    classification?: string; // 구분
    registrationNumber?: string; // 등록번호
    // 공통 필드
    publishedDate: string;
    summary: string;
    contents?: string;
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
    // 논문 필드
    firstAuthor: '',
    coAuthors: [],
    publication: '',
    doi: '',
    issn: '',
    pageCount: undefined,
    // 특허 필드
    applicant: '',
    classification: '',
    registrationNumber: '',
    // 공통 필드
    publishedDate: '',
    summary: '',
    contents: '',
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
    const isPatent = formData.materialType === '특허';
    
    return {
        type: 'research' as const,
        title: formData.title,
        publishStatus: formData.publishStatus,
        materialType: formData.materialType,
        // 논문 필드 (특허가 아닐 때만)
        firstAuthor: isPatent ? '' : formData.firstAuthor,
        coAuthors: isPatent ? [] : (formData.coAuthors || []),
        publication: isPatent ? formData.classification : formData.publication, // 특허: 구분, 논문: 학술지/기관명
        doi: isPatent ? '' : formData.doi,
        issn: isPatent ? '' : formData.issn,
        pageCount: isPatent ? undefined : formData.pageCount,
        // 특허 필드
        applicant: isPatent ? formData.applicant : undefined,
        registrationNumber: isPatent ? formData.registrationNumber : undefined,
        // 공통 필드
        publishedDate: formData.publishedDate,
        summary: formData.summary,
        contents: formData.contents,
        relatedProject: formData.relatedProject,
        fundingAgency: formData.fundingAgency,
        resourceLink: formData.resourceLink,
        additionalNotes: formData.additionalNotes,
        fileUrl: formData.attachmentUrls?.[0]
    }
}

// MARK: - 역변환
export function fromApiResponse(data: ResearchMaterial): DocumentFormState {
    const isPatent = data.materialType === '특허';
    
    return {
        materialType: data.materialType,
        title: data.title,
        // 논문 필드
        firstAuthor: data.firstAuthor || '',
        coAuthors: data.coAuthors,
        publication: isPatent ? '' : data.publication,
        doi: data.doi,
        issn: data.issn,
        pageCount: data.pageCount,
        // 특허 필드
        applicant: (data as any).applicant || '',
        classification: isPatent ? data.publication : '', // publication 필드를 구분으로 사용
        registrationNumber: (data as any).registrationNumber || '',
        // 공통 필드
        publishedDate: data.publishedDate,
        summary: data.summary,
        contents: data.contents,
        attachmentFiles: [],
        attachmentUrls: data.fileUrl ? [data.fileUrl] : [],
        publishStatus: data.publishStatus,
        relatedProject: data.relatedProject,
        fundingAgency: data.fundingAgency,
        resourceLink: data.resourceLink,
        additionalNotes: data.additionalNotes
    }
}
