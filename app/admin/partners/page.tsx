import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth-middleware';
import { PartnersManager } from './partners-manager';

export default async function PartnersAdminPage() {
    const token = (await cookies()).get('token')?.value;
    const user = token ? verifyToken(token) : null;
    if (!user) redirect('/login');
    if (user.role !== 'admin') notFound();

    return (
        <main className='bg-slate-900 pt-24 sm:pt-32'>
            <div className='bg-white px-4 py-10 sm:px-8'>
                <div className='mx-auto max-w-2xl'>
                    <h1 className='mb-2 text-2xl font-semibold'>협력사 관리</h1>
                    <p className='mb-6 text-sm text-gray-600'>추가하거나 제거하면 홈페이지 협력기관 목록에 바로 반영됩니다.</p>
                    <PartnersManager />
                </div>
            </div>
        </main>
    );
}
