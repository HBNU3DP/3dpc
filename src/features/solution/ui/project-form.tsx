'use client';

import { ProjectFormState } from '@/features/solution/types';
import { InputField } from '@/shared/ui/input';
import { Dropdown } from '@/shared/ui/dropdown';

interface Props {
	formData: ProjectFormState;
	onUpdatedField: (field: keyof ProjectFormState, value: any) => void;
}

const currentYear = new Date().getFullYear();
const YEAR_RANGE = 20;

const yearOptions = Array.from({ length: YEAR_RANGE * 2 + 1 }, (_, index) => {
	const year = currentYear + YEAR_RANGE - index;
	return { value: `${year}`, label: `${year}년` };
});

const statusOptions = [
	{ value: '진행중', label: '진행중' },
	{ value: '완료', label: '완료' },
	{ value: '중단', label: '중단' },
] as const;

export function ProjectForm({ formData, onUpdatedField }: Props) {
	return (
		<div className="form-section">
			<h1>프로젝트 정보 입력</h1>

			<div className="flex gap-[25px]">
				<section className="flex-1">
					<label>과제명 *</label>
					<InputField
						placeholder="프로젝트 제목을 입력하세요"
						value={formData.title}
						onChange={(event) => onUpdatedField('title', event.target.value)}
					/>
				</section>
				<section className="flex-1">
					<label>지원기관 *</label>
					<InputField
						placeholder="지원기관을 입력하세요"
						value={formData.fundingAgency}
						onChange={(event) => onUpdatedField('fundingAgency', event.target.value)}
					/>
				</section>
			</div>

			<div className="flex gap-[25px]">
				<section className="flex-1">
					<label>과제 시작 연도 *</label>
					<Dropdown
						placeholder="시작 연도를 선택하세요"
						options={yearOptions}
						value={formData.startYear}
						onChange={(value) => onUpdatedField('startYear', value)}
					/>
				</section>
				<section className="flex-1">
					<label>과제 종료 연도 *</label>
					<Dropdown
						placeholder="종료 연도를 선택하세요"
						options={yearOptions}
						value={formData.endYear}
						onChange={(value) => onUpdatedField('endYear', value)}
					/>
				</section>
			</div>

			<div className="flex gap-[25px]">
				<section className="flex-1">
					<label>총 연구비 (선택)</label>
					<InputField
						placeholder="예: 5억원"
						value={formData.totalBudget}
						onChange={(event) => onUpdatedField('totalBudget', event.target.value)}
					/>
				</section>
				<section className="flex-1">
					<label>진행 상태</label>
					<Dropdown
						placeholder="진행 상태를 선택하세요"
						options={statusOptions.map((option) => ({ value: option.value, label: option.label }))}
						value={formData.status}
						onChange={(value) => onUpdatedField('status', value as ProjectFormState['status'])}
					/>
				</section>
			</div>

			<section>
				<label>프로젝트 소개</label>
				<textarea
					className="input-filed h-[140px] resize-none"
					placeholder="프로젝트에 대한 설명을 입력하세요"
					value={formData.description}
					onChange={(event) => onUpdatedField('description', event.target.value)}
				/>
			</section>

			<div className="flex gap-[25px]">
				<section className="flex-1">
					<label>핵심 기술 (쉼표로 구분)</label>
					<InputField
						placeholder="예: 금속 적층, AI 공정 제어"
						value={formData.coreTechnologies}
						onChange={(event) => onUpdatedField('coreTechnologies', event.target.value)}
					/>
				</section>
				<section className="flex-1">
					<label>응용 분야 (쉼표로 구분)</label>
					<InputField
						placeholder="예: 국방, 의료"
						value={formData.applications}
						onChange={(event) => onUpdatedField('applications', event.target.value)}
					/>
				</section>
			</div>

			<section>
				<label>개발 소재 (쉼표로 구분)</label>
				<InputField
					placeholder="예: 티타늄 합금, 특수 폴리머"
					value={formData.developedMaterials}
					onChange={(event) => onUpdatedField('developedMaterials', event.target.value)}
				/>
			</section>
		</div>
	);
}
