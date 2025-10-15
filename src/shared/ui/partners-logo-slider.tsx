import Image from 'next/image';


interface PartnerLogoSliderProps {
	speed?: number; // Note: - 숫자 클 수록 느림(duration)
	direction: 'left' | 'right';
}

const PARTNER_LOGOS = [
	'/partners/logo1.svg',
	'/partners/logo2.svg',
	'/partners/logo3.svg',
	'/partners/logo4.svg',
	'/partners/logo5.svg',
	'/partners/logo6.svg',
	'/partners/logo7.svg',
	'/partners/logo8.svg',
	'/partners/logo9.svg',
	'/partners/logo10.svg',
	'/partners/logo11.svg',
	'/partners/logo12.svg',
	'/partners/logo13.svg',
	'/partners/logo14.svg',
	'/partners/logo15.svg',
];

export function PartnersLogoSlider({ direction, speed = 30 }: PartnerLogoSliderProps) {
	const items = [...PARTNER_LOGOS, ... PARTNER_LOGOS, ... PARTNER_LOGOS];

    // === JSX ===
	return (
		<>
			{/* MARK: - 전체 컨테이너 */}
			<div className='overflow-hidden w-full transform-gpu will-change-transform'>
				<div
					className={`flex w-max gap-x-12 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left': 'animate-scroll-right'}`}
					style={{ ['--scroll-duration' as any]: `${speed}s` }}
				>
                    {[...PARTNER_LOGOS, ... PARTNER_LOGOS].map((logo, index) => {
                        const isDup = index >= PARTNER_LOGOS.length
                        return (
                            <Image
                                key={`${logo}-${index}`}
                                src={logo}
                                width={120}
                                height={60}
                                alt='Partners Logo'
								loading='eager'
                                className='object-contain shrink-0 justify-center'
                                aria-hidden={isDup}
                            />
                        )
                    })}
                </div>
			</div>
		</>
	);
}
