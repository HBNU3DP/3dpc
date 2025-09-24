'use client';
import { PartnersLogoSlider } from '@/shared/ui/partners-logo-slider';
import { Footer } from '@/shared/ui/footer';

export default function Home() {
	return (
		<>
			<PartnersLogoSlider speed={10} direction="left" />
			<Footer />

		</>
	);
	
}
