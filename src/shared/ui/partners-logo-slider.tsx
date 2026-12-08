'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import type { Partner } from '@/shared/lib/partners';

interface PartnerLogoSliderProps {
	speed?: number; // Note: - 숫자 클 수록 느림(duration)
	direction: 'left' | 'right';
}

export function PartnersLogoSlider({ direction, speed = 30 }: PartnerLogoSliderProps) {
	const [partners, setPartners] = useState<Partner[]>([]);
	useEffect(() => {
		const controller = new AbortController();
		fetch('/api/partners', { cache: 'no-store', signal: controller.signal })
			.then(async (response) => {
				if (!response.ok) throw new Error('Could not load partners');
				const { data } = await response.json() as { data: Partner[] };
				setPartners(data);
			})
			.catch((error: unknown) => {
				if (!controller.signal.aborted) console.error(error);
			});
		return () => controller.abort();
	}, []);
	if (partners.length === 0) return null;
	return (
		<>
			{/* MARK: - 전체 컨테이너 */}
			<div className="overflow-hidden w-full transform-gpu will-change-transform">
				<div
					className={`flex items-center w-max gap-x-12 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left' : 'animate-scroll-right'}`}
					style={{ '--scroll-duration': `${speed}s` } as CSSProperties}
				>
					{[...partners, ...partners].map((logo, index) => {
						const isDup = index >= partners.length;
						const logoContent = (
							<div
								className="flex w-[140px] shrink-0 flex-col items-center gap-2"
								key={`${logo.id}-${index}-content`}
							>
								<Image
									src={logo.image}
									width={120}
									height={60}
									alt={logo.name}
									loading="eager" unoptimized
									className="h-[60px] object-contain"
									aria-hidden={isDup}
								/>
								<span className="text-center text-[12px] font-medium text-[#4B5563]">{logo.name}</span>
							</div>
						);

						return logo.url ? (
							<Link href={logo.url} key={`${logo.id}-${index}`} target="_blank" rel="noopener noreferrer">
								{logoContent}
							</Link>
						) : (
							<div key={`${logo.id}-${index}`}>{logoContent}</div>
						);
					})}
				</div>
			</div>
		</>
	);
}
