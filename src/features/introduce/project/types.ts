import type { Application, Project } from '@/types/index';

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

// TITLE: 주요 R&D 프로젝트 폼 dto 정의

export interface ProjectFormState {
	title: string;
	fundingAgency: string;
	startYear: string;
	endYear: string;
	totalBudget: string;
	status: Project['status'];
	description: string;
	coreTechnologies: string;
	applications: string;
	developedMaterials: string;
}

export const initialProjectFormState: ProjectFormState = {
	title: '',
	fundingAgency: '',
	startYear: '',
	endYear: '',
	totalBudget: '',
	status: '진행중',
	description: '',
	coreTechnologies: '',
	applications: '',
	developedMaterials: '',
};

export function projectToApiPayload(form: ProjectFormState) {
	const parseList = (value: string) =>
		value
			.split(',')
			.map((item) => item.trim())
			.filter(Boolean);

	const nowYear = new Date().getFullYear();
	const startYear = Number.parseInt(form.startYear, 10);
	const endYear = Number.parseInt(form.endYear, 10);

	return {
		type: 'project' as const,
		title: form.title.trim(),
		fundingAgency: form.fundingAgency.trim(),
		startYear: Number.isNaN(startYear) ? nowYear : startYear,
		endYear: Number.isNaN(endYear) ? nowYear : endYear,
		totalBudget: form.totalBudget.trim() || '0',
		description: form.description.trim(),
		status: form.status,
		coreTechnologies: parseList(form.coreTechnologies),
		applications: parseList(form.applications),
		developedMaterials: parseList(form.developedMaterials),
	};
}

export function projectFromApi(project: Project): ProjectFormState {
	return {
		title: project.title,
		fundingAgency: project.fundingAgency,
		startYear: project.startYear ? String(project.startYear) : '',
		endYear: project.endYear ? String(project.endYear) : '',
		totalBudget: project.totalBudget && project.totalBudget !== '0' ? project.totalBudget : '',
		status: project.status,
		description: project.description ?? '',
		coreTechnologies: (project.coreTechnologies || []).join(', '),
		applications: (project.applications || []).join(', '),
		developedMaterials: (project.developedMaterials || []).join(', '),
	};
}
