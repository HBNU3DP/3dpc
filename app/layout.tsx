
import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import { Footer } from '@/shared/ui/footer'
import { Container } from '@/shared/ui/container';
import { Navigation } from '@/widgets/navigation';
import './globals.css';

export const metadata: Metadata = {
    title: '스마트 3D프린팅 연구소',
    description: '',
    icons: {
        icon: '/logo-3dp.svg'
    },
    openGraph: {
        title: "스마트 3D프린팅 센터",
        description: "다양한 분야에서 3D프린팅 기술을 연구하고 발전시키는 데 중점을 두고 있는 창의적인 공간입니다. 산업 전반에 걸쳐 3D프린팅의 적용 가능성을 확대하기 위해 노력하고 있습니다.",
        url: "https://3dpc-web.vercel.app/", // NOTE: 추후 실제 url로 변경
        siteName: "스마트 3D프린팅 센터",
        type: "website",
        images: [
            {
                url:'/thumnail.png',
                width: 1200,
                height: 630,
                alt: '스마트 3d 프린팅 연구소'
            }
        ]
    }
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ko">
            <body>
                <Providers>
                    <Navigation />
                    <main>
                        <Container>
                            {children}
                        </Container>
                    </main>
                    <Footer />
                </Providers>
            </body>
        </html>
    );
}
