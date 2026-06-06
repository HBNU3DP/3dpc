import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';

interface PartnerLogoSliderProps {
	speed?: number; // Note: - 숫자 클 수록 느림(duration)
	direction: 'left' | 'right';
}

const PARTNER_LOGOS = [
	{
		name: '국방부',
		image: '/partners/logo1.svg',
		url: 'https://www.mnd.go.kr/mbshome/mbs/mnd/index.jsp',
	},
	{
		name: '한국생산기술연구원',
		image: '/partners/logo2.svg',
		url: 'https://www.kitech.re.kr/main/main.php',
	},
	{
		name: 'Materialise',
		image: '/partners/logo3.svg',
		url: 'https://www.materialise.com/ko',
	},
	{
		name: 'ARUM',
		image: '/partners/logo4.svg',
		url: 'https://arumdentistry.com/kor/',
	},
	{
		name: '한국항공우주연구원',
		image: '/partners/logo5.svg',
		url: 'https://www.kari.re.kr/kor',
	},
	{
		name: '경북대학교',
		image: '/partners/logo6.svg',
		url: 'https://knu.ac.kr/wbbs/wbbs/main/main.action',
	},
	{
		name: '3D Lab',
		image: '/partners/logo7.svg',
		url: 'https://3dlab.kr/',
	},
	{
		name: '대한항공',
		image: '/partners/logo8.svg',
		url: 'https://www.koreanair.com/',
	},
	{
		name: 'Veltz 3D',
		image: '/partners/logo9.svg',
		url: 'https://www.veltz3d.com/',
	},
	{
		name: 'KTC',
		image: '/partners/logo10.svg',
		url: 'https://ktc3d.com/',
	},
	{
		name: '비츠로테크',
		image: '/partners/logo11.svg',
		url: 'https://vitzrotech.com/',
	},
	{
		name: 'AM Solutions',
		image: '/partners/logo12.svg',
		url: 'https://amsolutions.co.kr/',
	},
	{
		name: '한국전자기술연구원',
		image: '/partners/logo13.svg',
		url: 'https://www.keti.re.kr/main/main.php',
	},
	{
		name: '한국기술',
		image: '/partners/logo14.svg',
		url: 'https://www.ktech21.com/',
	},
	{
		name: '링크솔루션',
		image: '/partners/logo15.svg',
		url: 'https://lincsolution.com/',
	},
	{
		name: 'Airrex',
		image: '/partners/logo16.png',
		url: 'https://airrexmall.co.kr/',
	},
	{
		name: '협력기관',
		image: '/partners/logo17.png',
		url: '',
	},
	{
		name: '만진',
		image: '/partners/logo18.jpg',
		url: 'http://www.manjin.co.kr/',
	},
	{
		name: 'HDM Con',
		image: '/partners/logo19.png',
		url: 'https://www.hdmcon.com/',
	},
];

export function PartnersLogoSlider({ direction, speed = 30 }: PartnerLogoSliderProps) {
	// === JSX ===
	return (
		<>
			{/* MARK: - 전체 컨테이너 */}
			<div className="overflow-hidden w-full transform-gpu will-change-transform">
				<div
					className={`flex items-center w-max gap-x-12 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left' : 'animate-scroll-right'}`}
					style={{ '--scroll-duration': `${speed}s` } as CSSProperties}
				>
					{[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((logo, index) => {
						const isDup = index >= PARTNER_LOGOS.length;
						const logoContent = (
							<div
								className="flex w-[140px] shrink-0 flex-col items-center gap-2"
								key={`${logo.image}-${index}-content`}
							>
								<Image
									src={logo.image}
									width={120}
									height={60}
									alt={logo.name}
									loading="eager"
									className="h-[60px] object-contain"
									aria-hidden={isDup}
								/>
								<span className="text-center text-[12px] font-medium text-[#4B5563]">{logo.name}</span>
							</div>
						);

						return logo.url ? (
							<Link href={logo.url} key={`${logo.image}-${index}`} target="_blank" rel="noopener noreferrer">
								{logoContent}
							</Link>
						) : (
							<div key={`${logo.image}-${index}`}>{logoContent}</div>
						);
					})}
				</div>
			</div>
		</>
	);
}
