'use client';

import { HeroBackground } from '@/widgets/hero-background';
import Button from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';
import type { Equipment } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Tech {
	name: string;
	fullName: string;
	description: string;
	subDescription: string[];
    imageUrl: string;
}

const TECH_DATA: Tech[] = [
	{
		name: 'PBF',
		fullName: 'PBF (Powder Bed Fusion)',
		description:
			'미세 금속분말을 얇게 도포하고 레이저로 선택적으로 용융·적층하는 정밀 금속 3D프린팅 기술입니다. 높은 정밀도와 우수한 기계적 특성을 확보할 수 있어 정밀 부품 제작에 널리 활용됩니다.',
		subDescription: [
			'미세 형상 및 복잡 구조 제작에 최적화',
			'우수한 표면 품질 및 기계적 특성 확보',
			'항공·의료·정밀기기용 소량 생산에 적합',
		],
        imageUrl: '/tech/img.png'
	},
	{
		name: 'DED',
		fullName: 'DED (Directed Energy Deposition)',
		description:
			'금속 분말 또는 와이어를 공급하면서 고출력 에너지를 이용해 적층하는 공정입니다. 대형 부품 제작과 보수(Repair)에 효율적이며, 소재 조합(멀티소재) 및 공정 조건 제어가 가능합니다.',
		subDescription: [
			'대형/두꺼운 금속 부품 제작 가능',
			'금속 부품 보수 및 재생에 최적화',
			'다양한 합금 조합 및 공정 맞춤화 용이',
		],
        imageUrl: '/tech/DED.jpg'
	},
	{
		name: 'PLASTIC',
		fullName: 'PLASTIC (SLA/FDM)',
		description:
			'고분자 소재를 적층하여 다양한 프로토타입과 실사용 부품을 제작하는 기술입니다. SLA는 높은 정밀도의 광경화 방식, FDM은 널리 사용되는 필라멘트 적층 방식으로 경제성이 높습니다.',
		subDescription: [
			'SLA: 고정밀·고표면 품질로 정밀 모델 제작',
			'FDM: 저비용·다양한 소재 선택 가능',
			'시제품 및 기능성 부품 제작에 적합',
		],
        imageUrl: '/tech/img.png'
	},
	{
		name: '시험·분석',
		fullName: '시험·분석',
		description:
			'적층된 금속 시편의 특성을 정량적으로 평가하기 위한 소재 시험 및 분석 과정입니다. 조직·기계적 특성·표면 품질 등을 비교하여 공정, 소재, 조건 최적화를 수행합니다.',
		subDescription: [
			'미세조직(OM/SEM) 및 조성 분석',
			'조도 측정 및 결함/기공률 평가',
			'기계적 특성 평가(경도·인장·피로 등)',
		],
        imageUrl: '/tech/img.png'
	},
	{
		name: '설계·해석',
		fullName: '설계·해석',
		description:
			'적층 제조에 특화된 CAD 설계 및 공정/재료 해석을 수행하여 제조 비용 감소와 최적 형상·공정 조건 도출을 목표로 합니다. 시뮬레이션 기반 설계로 실패 비용을 줄입니다.',
		subDescription: [
			'경량 구조 및 격자 구조 설계 최적화',
			'열/잔류응력/변형 예측을 통한 공정 개선',
			'구성요소별 소재 특성 및 상변화 해석 가능',
		],
        imageUrl: '/tech/img.png'
	},
];

const EQUIPMENT_CATEGORY_MAP: Record<Tech['name'], Equipment['category']> = {
	PBF: 'PBF',
	DED: 'DED',
	PLASTIC: 'PLASTIC',
	'시험·분석': '시험평가',
	'설계·해석': '설계/해석',
};

function useInViewAnimation<T extends HTMLElement>({
	rootMargin = '0px',
	threshold = 0.2,
	once = true,
}: {
	rootMargin?: string;
	threshold?: number | number[];
	once?: boolean;
} = {}) {
	const [isVisible, setIsVisible] = useState(false);
	const elementRef = useRef<T | null>(null);

	useEffect(() => {
		const element = elementRef.current;

		if (!element) {
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						setIsVisible(true);

						if (once) {
							observer.unobserve(entry.target);
						}
					} else if (!once) {
						setIsVisible(false);
					}
				});
			},
			{
				rootMargin,
				threshold,
			},
		);

		observer.observe(element);

		return () => {
			observer.disconnect();
		};
	}, [once, rootMargin, threshold]);

	return { ref: elementRef, isVisible };
}

function EquipmentCard({ equipment, index }: { equipment: Equipment; index: number }) {
	const { ref, isVisible } = useInViewAnimation<HTMLAnchorElement>({
		threshold: 0.3,
	});
	const isRemoteImage = equipment.imageUrl?.startsWith('http') ?? false;

	return (
		<Link
			ref={ref}
			href={`/equipment/${equipment.id}`}
			className={cn(
				'card flex h-full flex-col gap-3 rounded-[16px] border border-border bg-white/70 p-4 shadow-sm backdrop-blur-sm opacity-0 translate-y-6 transition-all duration-300 ease-out',
				isVisible &&
					'opacity-100 translate-y-0 cursor-pointer hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-point/40 focus-visible:border-text-point',
			)}
			style={isVisible ? { transitionDelay: `${Math.min(index * 0.08, 0.4)}s` } : undefined}
		>
			<div className='relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-white border border-[#EFEFEF]'>
				<Image
					src={equipment.imageUrl || '/image-alt.png'}
					alt={equipment.name}
					fill
					sizes='(min-width: 1536px) 320px, (min-width: 1280px) 28vw, (min-width: 1024px) 32vw, (min-width: 768px) 44vw, 90vw'
					className='object-contain'
					unoptimized={equipment.imageUrl?.includes('amazonaws.com')}
				/>
			</div>
			<div className='flex flex-col gap-2'>
				<p className='text-[13px] font-semibold uppercase tracking-[0.08em] text-text-point md:text-[14px]'>
					{equipment.model}
				</p>
				<h3 className='line-clamp-2 text-[18px] font-semibold text-text-default md:text-[20px]'>
					{equipment.name}
				</h3>
				<p className='text-[13px] text-text-description md:text-[14px]'>
					{equipment.manufacturer}
				</p>
				{equipment.specifications?.technology && (
					<p className='text-[12px] text-text-description md:text-[13px]'>
						{equipment.specifications.technology}
					</p>
				)}
			</div>
		</Link>
	);
}

export default function Tech() {
	const [isSelected, setIsSelected] = useState<string>('PBF');
	const techButtonGroupClassName =
		'mt-[24px] flex flex-wrap items-center justify-center gap-[12px]';
	const selectedTech =
		TECH_DATA.find((tech) => tech.name === isSelected) ?? TECH_DATA[0];
	const [equipments, setEquipments] = useState<Equipment[]>([]);
	const [isLoadingEquipments, setIsLoadingEquipments] = useState<boolean>(false);
	const [equipmentError, setEquipmentError] = useState<string>('');

	useEffect(() => {
		let isMounted = true;

		const fetchEquipments = async () => {
			try {
				setIsLoadingEquipments(true);

				const response = await fetch('/api/equipment');

				if (!response.ok) {
					throw new Error('장비 정보를 불러오지 못했습니다.');
				}

				const result = await response.json();
				const items: Equipment[] = result?.data ?? [];

				if (!isMounted) {
					return;
				}

				setEquipments(items);
				setEquipmentError('');
			} catch (error) {
				if (!isMounted) {
					return;
				}

				const message =
					error instanceof Error
						? error.message
						: '장비 정보를 불러오는 중 오류가 발생했습니다.';

				setEquipmentError(message);
			} finally {
				if (isMounted) {
					setIsLoadingEquipments(false);
				}
			}
		};

		void fetchEquipments();

		return () => {
			isMounted = false;
		};
	}, []);

	const filteredEquipments = useMemo(() => {
		if (!selectedTech) {
			return [];
		}

		const category = EQUIPMENT_CATEGORY_MAP[selectedTech.name];
		if (!category) {
			return [];
		}

		return equipments.filter((equipment) => {
			const matchesCategory = equipment.category === category;
			const isVisible = equipment.publishStatus === 'published';

			return matchesCategory && isVisible;
		});
	}, [equipments, selectedTech]);

	return (
		<>
			{/* MARK: - 전체 컨테이너 */}
			<div id="tech" className='flex flex-col'>
				<HeroBackground
					title='핵심 기술'
					description='첨단 적층제조 기술로 산업의 패러다인을 바꾸는 혁신적인 솔루션을 제공합니다'
				/>
				{/* MARK: 기술 카테고리 버튼 그룹 */}
				<div className={techButtonGroupClassName}>
					{TECH_DATA.map((item) => {
						const isActive = isSelected === item.name;

						return (
							<Button
								key={item.name}
								status={isActive ? 'create' : 'cancle'}
								className={cn(
									'aspect-[141/54] min-w-[141px] items-center justify-center px-[24px] text-[14px] font-medium transition-colors md:text-[16px]',
									!isActive && 'text-[#979797]'
								)}
								onClick={() => setIsSelected(item.name)}
							>
								{item.name}
							</Button>
						);
					})}
				</div>

				{/* MARK: - introduction */}
				<div className='mt-[48px] flex flex-col'>
					<span className='section-title-en'>INTRODUCTION</span>
					{selectedTech && (
						<div
							key={selectedTech.name}
							className='flex flex-col gap-6 md:flex-row md:items-start md:justify-between animate-fade-in'
						>
							{/* MARK: 텍스트 섹션 */}
							<section className='flex-2'>
								<h2 className='section-title-ko'>{selectedTech.fullName}</h2>
								<p className='mt-4 max-w-[700px] text-[#9F9F9F] font-[300] leading-relaxed md:text-[20px]'>
									{selectedTech.description}
								</p>
								<ul className='mt-6 grid gap-3 text-[14px] text-text-description md:text-[18px]'>
									{selectedTech.subDescription.map((item) => (
										<li key={item} className='flex items-center gap-3'>
											<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
												<path d="M8.6 11.8L6.45 9.65C6.26667 9.46667 6.03333 9.375 5.75 9.375C5.46667 9.375 5.23333 9.46667 5.05 9.65C4.86667 9.83333 4.775 10.0667 4.775 10.35C4.775 10.6333 4.86667 10.8667 5.05 11.05L7.9 13.9C8.1 14.1 8.33333 14.2 8.6 14.2C8.86667 14.2 9.1 14.1 9.3 13.9L14.95 8.25C15.1333 8.06667 15.225 7.83333 15.225 7.55C15.225 7.26667 15.1333 7.03333 14.95 6.85C14.7667 6.66667 14.5333 6.575 14.25 6.575C13.9667 6.575 13.7333 6.66667 13.55 6.85L8.6 11.8ZM10 20C8.61667 20 7.31667 19.7375 6.1 19.2125C4.88333 18.6875 3.825 17.975 2.925 17.075C2.025 16.175 1.3125 15.1167 0.7875 13.9C0.2625 12.6833 0 11.3833 0 10C0 8.61667 0.2625 7.31667 0.7875 6.1C1.3125 4.88333 2.025 3.825 2.925 2.925C3.825 2.025 4.88333 1.3125 6.1 0.7875C7.31667 0.2625 8.61667 0 10 0C11.3833 0 12.6833 0.2625 13.9 0.7875C15.1167 1.3125 16.175 2.025 17.075 2.925C17.975 3.825 18.6875 4.88333 19.2125 6.1C19.7375 7.31667 20 8.61667 20 10C20 11.3833 19.7375 12.6833 19.2125 13.9C18.6875 15.1167 17.975 16.175 17.075 17.075C16.175 17.975 15.1167 18.6875 13.9 19.2125C12.6833 19.7375 11.3833 20 10 20Z" fill="#039CB9"/>
											</svg>
											<span className='text-[#333333] font-[300]'>{item}</span>
										</li>
									))}
								</ul>
							</section>
							
							{/* MARK: 이미지 섹션 */}
							<section className='flex-1'>
								<div className='relative aspect-[584/384] min-w-[584px] animate-fade-in-delayed'>
									<Image
										src={selectedTech.imageUrl}
										alt={selectedTech.fullName}
										fill
										className='h-full w-full rounded-[12px]'
									/>
								</div>
							</section>
						</div>
					)}
				</div>

			

				{/* TODO: PROCESS 섹션 자료 준비 후 주석 해제 */}
				{/* <div>
					<span className='section-title-en'>PROCESS</span>
				</div> */}

				{/* TODO: METAL 섹션 자료 준비 후 주석 해제 */}
				{/* <div>
					<span className='section-title-en'>METAL</span>
				</div> */}

				{/* MARK: - EQUIPMENT */}
				<div className='mt-[48px] flex flex-col md:mb-[420px]'>
					<span className='section-title-en'>EQUIPMENT</span>
					<h2 className='section-title-ko animate-fade-in' key={`${selectedTech?.name}-equipment-title`}>
						보유 장비
					</h2>
					{isLoadingEquipments ? (
						<p className='text-[14px] text-text-description md:text-[16px]'>
							장비 정보를 불러오는 중입니다...
						</p>
					) : equipmentError ? (
						<p className='text-[14px] text-red-500 md:text-[16px]'>
							{equipmentError}
						</p>
					) : filteredEquipments.length > 0 ? (
						<div
							key={selectedTech.name}
							className='grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-4 animate-fade-in'
						>
							{filteredEquipments.map((equipment, index) => (
								<EquipmentCard key={equipment.id} equipment={equipment} index={index} />
							))}
						</div>
					) : (
						<p className='text-[14px] text-text-description md:text-[16px]'>
							선택된 기술에 등록된 장비가 없습니다.
						</p>
					)}
				</div>

				{/* TODO: APPLICATION 섹션 자료 준비 후 주석 해제 */}
				{/* <div>
					<span className='section-title-en'>APPLICATION</span>
				</div> */}
			</div>
		</>
	);
}
