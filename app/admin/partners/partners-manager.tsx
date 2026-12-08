'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import type { Partner } from '@/shared/lib/partners';

const inputClass = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm';

export function PartnersManager() {
    const [partners, setPartners] = useState<Partner[] | null>(null);
    const [editing, setEditing] = useState<Partner | null>(null);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        fetch('/api/partners', { cache: 'no-store', signal: controller.signal }).then(async (result) => {
            if (!result.ok) throw new Error();
            setPartners((await result.json()).data);
        }).catch(() => {
            if (!controller.signal.aborted) setError('목록을 불러오지 못했습니다. 페이지를 새로고침해 주세요.');
        });
        return () => controller.abort();
    }, []);

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        setBusy(true);
        setError('');
        setStatus('');
        try {
            const endpoint = editing ? `/api/partners?id=${encodeURIComponent(editing.id)}` : '/api/partners';
            const result = await fetch(endpoint, { method: editing ? 'PATCH' : 'POST', body: new FormData(form) });
            const body = await result.json();
            if (!result.ok) throw new Error(body.error);
            const partner: Partner = body.data;
            setPartners((current) => editing
                ? (current ?? []).map((item) => item.id === partner.id ? partner : item)
                : [...(current ?? []), partner]);
            form.reset();
            setEditing(null);
            setStatus(editing ? '협력사 정보를 수정했습니다.' : '협력사를 추가했습니다.');
        } catch (err) {
            setError(err instanceof Error ? err.message : '저장하지 못했습니다.');
        } finally { setBusy(false); }
    }

    async function remove(partner: Partner) {
        if (!window.confirm(`'${partner.name}'을 홈페이지 목록에서 제거할까요?`)) return;
        setBusy(true);
        setError('');
        setStatus('');
        try {
            const result = await fetch(`/api/partners?id=${encodeURIComponent(partner.id)}`, { method: 'DELETE' });
            if (!result.ok) throw new Error((await result.json()).error);
            setPartners((current) => (current ?? []).filter((item) => item.id !== partner.id));
            if (editing?.id === partner.id) setEditing(null);
            setStatus('홈페이지 목록에서 제거했습니다.');
        } catch (err) {
            setError(err instanceof Error ? err.message : '제거하지 못했습니다.');
        } finally { setBusy(false); }
    }

    return (
        <>
            <form id='partner-form' key={editing?.id ?? 'new'} onSubmit={save} className='grid gap-4 rounded-xl border border-gray-200 p-4 sm:p-5'>
                <h2 className='text-lg font-semibold'>{editing ? `${editing.name} 수정` : '협력사 추가'}</h2>
                <label className='grid gap-1 text-sm font-medium'>로고 이미지
                    <input required={!editing} type='file' name='logo' accept='image/png,image/jpeg,image/webp' className={inputClass} />
                    <span className='text-xs font-normal text-gray-600'>PNG, JPG, WebP · 최대 2MB{editing && ' · 선택하지 않으면 기존 로고 유지'}</span>
                </label>
                <label className='grid gap-1 text-sm font-medium'>이름
                    <input required name='name' defaultValue={editing?.name ?? ''} maxLength={80} className={inputClass} />
                </label>
                <label className='grid gap-1 text-sm font-medium'>링크
                    <input required={!editing} type='url' name='url' defaultValue={editing?.url ?? ''} maxLength={2048} placeholder='https://example.com' className={inputClass} />
                </label>
                <button type='submit' disabled={busy || partners === null} className='justify-self-start rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50'>{editing ? '변경 저장' : '추가'}</button>
                {editing && <button type='button' disabled={busy} onClick={() => { setEditing(null); setError(''); setStatus(''); }} className='justify-self-start rounded-lg border border-gray-300 px-4 py-2 text-sm'>취소</button>}
            </form>
            {status && <p role='status' className='mt-3 text-sm text-green-700'>{status}</p>}
            {error && <p role='alert' className='mt-3 text-sm text-red-700'>{error}</p>}
            <h2 className='mt-8 text-lg font-semibold'>등록된 협력사</h2>
            {partners === null && !error && <p className='mt-2 text-sm'>불러오는 중입니다.</p>}
            {partners?.length === 0 && <p className='mt-2 text-sm'>등록된 협력사가 없습니다.</p>}
            <ul className='mt-3 divide-y divide-gray-200'>
                {partners?.map((partner) => (
                    <li key={partner.id} className='flex items-center gap-3 py-3'>
                        <Image src={partner.image} alt='' width={64} height={36} unoptimized className='h-9 w-16 shrink-0 object-contain' />
                        <div className='min-w-0 flex-1'>
                            <p className='break-words text-sm font-medium'>{partner.name}</p>
                            {partner.url && <a className='block truncate text-xs text-gray-600 underline' href={partner.url} target='_blank' rel='noopener noreferrer'>{partner.url}</a>}
                        </div>
                        <button type='button' disabled={busy} aria-label={`${partner.name} 수정`} onClick={() => {
                            setEditing(partner);
                            setError('');
                            setStatus('');
                            document.getElementById('partner-form')?.scrollIntoView({ block: 'start' });
                        }} className='shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-50'>수정</button>
                        <button type='button' onClick={() => remove(partner)} disabled={busy} aria-label={`${partner.name} 제거`} className='rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-700 disabled:opacity-50'>제거</button>
                    </li>
                ))}
            </ul>
        </>
    );
}
