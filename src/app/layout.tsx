import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
	title: '스마트 3D프린팅 센터',
	description: '',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="ko">
			<body>{children}</body>
		</html>
	);
}
