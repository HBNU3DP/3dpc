'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { Member } from '@/types';

const teams = [
    { name: 'PBF팀', area: 'PBF' },
    { name: 'DED팀', area: 'DED' },
    { name: 'PLASTIC팀', area: '플라스틱' },
] as const;

export function OrganizationChart() {
    const [counts, setCounts] = useState<Record<string, number>>({});

    useEffect(() => {
        const controller = new AbortController();
        fetch('/api/members', { signal: controller.signal })
            .then(async (response) => {
                if (!response.ok) throw new Error('Could not load team counts');
                const members = await response.json() as Member[];
                const students = members.filter((member) => member.category === '학생 연구원');
                setCounts(Object.fromEntries(teams.map(({ area }) => [
                    area, students.filter((member) => member.researchAreas?.includes(area)).length,
                ])));
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) console.error(error);
            });
        return () => controller.abort();
    }, []);

    return (
        <div className="mx-auto grid w-full max-w-[1000px] items-center gap-6 p-4 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] md:gap-10 md:p-10">
            <div className="flex flex-col gap-5 rounded-[18px] border border-[#D9EEF2] bg-[#F4FBFC] p-5 sm:p-8">
                <p className="text-[14px] font-semibold uppercase tracking-[0.12em] text-[#039CB9]">Smart 3D Printing Lab</p>
                <div>
                    <h2 className="text-[28px] font-bold text-[#111827]">연구소 조직 체계</h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563]">
                        PBF, DED, PLASTIC 팀이 적층제조 장비와 공정 연구를 분담하고, 학생 연구원과 실무 인력이 프로젝트 중심으로 협업합니다.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {teams.map(({ name, area }) => (
                        <div key={area} className="rounded-[10px] border border-[#B9E2E8] bg-white px-3 py-3 last:col-span-2">
                            <p className="text-[15px] font-semibold text-[#02545E]">{name}</p>
                            {counts[area] !== undefined && <p className="mt-1 text-[12px] text-[#6B7280]">{counts[area]}명</p>}
                        </div>
                    ))}
                </div>
            </div>
            <Image src="/intro/org-chart.svg" alt="연구소 조직도: 센터장, 연구원, 학생연구원, PBF팀, DED팀, PLASTIC팀" width={640} height={300} className="h-auto w-full" unoptimized />
        </div>
    );
}
