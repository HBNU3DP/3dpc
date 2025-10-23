
import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import { Footer } from '@/shared/ui/footer'
import { Container } from '@/shared/ui/container';
import { Navigation } from '@/widgets/navigation';
import './globals.css';

export const metadata: Metadata = {
    title: '스마트 3D프린팅 센터',
    description: '',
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
