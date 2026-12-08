'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { decodeToken, getValidToken } from '@/shared/lib/auth-utils';
import { LogoutButton } from '@/features/auth/logout-button';

export function Navigation() {
    const isPartnersPage = usePathname() === '/admin/partners';
    // === state ===
    const [open, setOpen] = useState(false);
    const [hasToken, setHasToken] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    // TODO: - 커스텀 훅으로 분리
    useEffect(() => {
        if (!open) return;
        
        const onOutside = (e: PointerEvent) => {
        const t = e.target as Node | null;
        const path = (e as any).composedPath?.() as EventTarget[] | undefined;

        const inPanel = panelRef.current
        ? path
        ? path.includes(panelRef.current)
        : !!(t && panelRef.current.contains(t))
        : false;

        const inButton = buttonRef.current
        ? path
        ? path.includes(buttonRef.current)
        : !!(t && buttonRef.current.contains(t))
        : false;
        if (!inPanel && !inButton) setOpen(false);
        };

    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
    }, [open])

    useEffect(() => {
        const updateAuthState = () => {
            if (typeof window === 'undefined') {
                return;
            }
            const token = getValidToken();
            setHasToken(!!token);
            setIsAdmin(!!token && decodeToken(token)?.role === 'admin');
        };

        const onStorage = (event: StorageEvent) => {
            if (!event.key || event.key === 'token' || event.key === 'user') {
                updateAuthState();
            }
        };

        updateAuthState();
        window.addEventListener('auth:changed', updateAuthState);
        window.addEventListener('storage', onStorage);

        return () => {
            window.removeEventListener('auth:changed', updateAuthState);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const close = () => setOpen(false);

    return (
        <header className={isPartnersPage ? 'relative z-50 w-full bg-slate-900' : 'absolute inset-x-0 top-0 z-50'}>
            {/* MARK: - 데스크탑 */}
            <div className={isPartnersPage ? 'hidden xl:block' : 'hidden sm:block'}>
                <div className='mx-10 md:mx-20 flex justify-between items-center py-6 border-b border-white/20'>
                    {/* MARK: - 로고 */}
                    <Link
                        href="/"
                        className='flex text-white items-center justify-center'
                    >
                        <div className=''>
                            <Image
                                src={'/logo-3dp.svg'}
                                alt='logo'
                                width={42}
                                height={49}
                                style={{ width: 'auto', height: 'auto' }}
                            />
                        </div>
                        
                        <h1 className='text-semibold text-[16px] md:text-[26px] ml-1 md:ml-3'>스마트 3D프린팅 연구소</h1>
                    </Link>
                    {/* MARK: - 데스크탑 버튼 */}
                    <nav className={isPartnersPage ? 'flex flex-wrap justify-end gap-x-6 gap-y-2 pl-6 text-sm items-center' : 'hidden sm:flex gap-9 text-[12px] md:text-16 text-text-default items-center'}>
                        
                        <div className='flex text-white justify-center'>
                            <Link href="/introduce">연구소 소개</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/tech">핵심 기술</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href='/solution'>산업별 적용사례</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/equipment">장비 및 시설</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/education">전문 교육</Link>
                        </div>

                        <div className='flex text-white justify-center'>
                            <Link href="/news">소식 및 자료</Link>
                        </div>
                        {hasToken && isAdmin && <Link href='/admin/partners' className='shrink-0 text-white'>협력사 관리</Link>}
                        {hasToken ? (
                            <LogoutButton
                                className='border-white/40 text-white hover:bg-white/10'
                                onLoggedOut={() => setHasToken(false)}
                            />
                        ) : (
                            <Link href="/login" className='flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/40 text-white hover:bg-white/10 transition-colors text-[12px] md:text-[14px]'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                                    <polyline points="10 17 15 12 10 7"/>
                                    <line x1="15" y1="12" x2="3" y2="12"/>
                                </svg>
                                로그인
                            </Link>
                        )}
                    </nav>
                </div>
            </div>

            {/* MARK: - 모바일 */}
            <div className={isPartnersPage ? 'block bg-black/50 backdrop-blur xl:hidden' : 'block bg-black/50 backdrop-blur sm:hidden'}>
                <div className='flex items-center justify-between py-4 px-2 max-h-[50px]'>
                    {/* MARK: - 로고 */}
                    <Link 
                        href="/"
                        className='flex text-white'
                    >   
                        <div className='relative aspect-[1/1] min-w-[36px]'>
                            <Image
                                src={'/logo-3dp.svg'}
                                alt='logo'
                                fill
                            />
                        </div>
                    </Link>
                    

                    {/* MARK: - 햄버거 버튼 */}
                    <button
                        type='button'
                        ref={buttonRef}
                        onClick={() => setOpen(v => !v)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 512 512"><path fill="#d5cbcb" d="M80 96h352v32H80zm0 144h352v32H80zm0 144h352v32H80z"/></svg>
                    </button>
                </div>
                

                
                

                {/* MARK: - 판넬 */}
                <div id='mobile-nav-panel' ref={panelRef} className={`${open ? 'block' : 'hidden'} w-full h-fit rounded-bl rounded-br`}> 
                    <nav className='mx-6 py-3 grid gap-2 text-white'>
                        <Link href='/introduce' className='px-1 py-2' onClick={close}>연구소 소개</Link>
                        <Link href='/tech' className='px-1 py-2' onClick={close}>핵심 기술</Link>
                        <Link href='/solution' className='px-1 py-2' onClick={close}>산업별 적용사례</Link>
                        <Link href='/equipment' className='px-1 py-2' onClick={close}>장비 및 시설</Link>
                        <Link href='/education' className='px-1 py-2' onClick={close}>전문 교육</Link>
                        <Link href='/news' className='px-1 py-2' onClick={close}>소식 및 자료</Link>
                        {hasToken && isAdmin && <Link href='/admin/partners' className='px-1 py-2' onClick={close}>협력사 관리</Link>}
                        {hasToken ? (
                            <LogoutButton
                                className='mt-2 border-white/40 text-white hover:bg-white/10'
                                onLoggedOut={() => {
                                    setHasToken(false);
                                    close();
                                }}
                            />
                        ) : (
                            <Link 
                                href="/login" 
                                onClick={close}
                                className='mt-2 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-white/40 text-white hover:bg-white/10 transition-colors'
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                                    <polyline points="10 17 15 12 10 7"/>
                                    <line x1="15" y1="12" x2="3" y2="12"/>
                                </svg>
                                로그인
                            </Link>
                        )}
                    </nav>
        </div>

            </div>
            
        </header>
    );
}
