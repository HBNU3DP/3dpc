import Image from 'next/image';
import Link from 'next/link';


interface PartnerLogoSliderProps {
	speed?: number; // Note: - 숫자 클 수록 느림(duration)
	direction: 'left' | 'right';
}

const PARTNER_LOGOS = [
	{
		image: '/partners/logo1.svg',
		url: 'https://www.mnd.go.kr/mbshome/mbs/mnd/index.jsp'
	},
	{
		image: '/partners/logo2.svg',
		url: 'https://www.kitech.re.kr/main/main.php'
	},
	{
		image: '/partners/logo3.svg',
		url: 'https://www.materialise.com/ko'
	},
	{
		image: '/partners/logo4.svg',
		url: 'https://arumdentistry.com/kor/'
	},
	{
		image: '/partners/logo5.svg',
		url: 'https://www.kari.re.kr/kor'
	},
	{
		image: '/partners/logo6.svg',
		url: 'https://knu.ac.kr/wbbs/wbbs/main/main.action'
	},
	{
		image: '/partners/logo7.svg',
		url: 'https://3dlab.kr/'
	},
	{
		image: '/partners/logo8.svg',
		url: 'https://www.koreanair.com/'
	},
	{
		image: '/partners/logo9.svg',
		url: 'https://www.veltz3d.com/'
	},
	{
		image: '/partners/logo10.svg',
		url: 'https://ktc3d.com/'
	},
	{
		image: '/partners/logo11.svg',
		url: 'https://vitzrotech.com/'
	},
	{
		image: '/partners/logo12.svg',
		url: 'https://amsolutions.co.kr/'
	},
	{
		image: '/partners/logo13.svg',
		url: 'https://www.keti.re.kr/main/main.php'
	},
	{
		image: '/partners/logo14.svg',
		url: 'https://www.ktech21.com/'
	},
	{
		image: '/partners/logo15.svg',
		url: 'https://lincsolution.com/'
	},
	{
		image: '/partners/logo16.png',
		url: 'https://airrexmall.co.kr/'
	},
	{
		image: '/partners/logo17.png',
		url: ''
	},
	{
		image: '/partners/logo18.png',
		url: 'http://www.manjin.co.kr/'
	},
	{
		image: '/partners/logo19.png',
		url: 'https://www.hdmcon.com/'
	},


];


export function PartnersLogoSlider({ direction, speed = 30 }: PartnerLogoSliderProps) {
	const items = [...PARTNER_LOGOS, ... PARTNER_LOGOS, ... PARTNER_LOGOS];

    // === JSX ===
	return (
		<>
			{/* MARK: - 전체 컨테이너 */}
			<div className='overflow-hidden w-full transform-gpu will-change-transform'>
				<div
					className={`flex items-center w-max gap-x-12 transform-gpu will-change-transform ${direction === 'left' ? 'animate-scroll-left': 'animate-scroll-right'}`}
					style={{ ['--scroll-duration' as any]: `${speed}s` }}
				>
                    {[...PARTNER_LOGOS, ... PARTNER_LOGOS].map((logo, index) => {
                        const isDup = index >= PARTNER_LOGOS.length
                        return (
							<Link href={logo.url}>
                            	<Image
									key={`${logo}-${index}`}
									src={logo.image}
									width={120}
									height={60}
									alt='Partners Logo'
									loading='eager'
									className='object-contain shrink-0 justify-center'
									aria-hidden={isDup}
                        		/>
							</Link>
                        )
                    })}
                </div>
			</div>
		</>
	);
}
