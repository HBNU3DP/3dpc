'use client';

import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { cn } from "@/shared/lib/utils";
import { Member } from "@/types";

interface OrgNodeProps {
    title: string;
    description?: string;
    isRoot?: boolean;
    className?: string;
    members?: string[];
}

function OrgCard({ title, description, isRoot, className, members }: OrgNodeProps) {
    return (
        <div className={cn(
            "relative z-10 flex flex-col items-center justify-center bg-white rounded-[6px] border border-[#039CB9]",
            isRoot
                ? "w-[130px] h-[50px] md:w-[130px] md:h-[50px] bg-[#02545E] p-2"
                : "min-w-[100px] w-auto p-3",
            className
        )}>
            <h3 className={cn(
                "font-bold text-center",
                isRoot ? "text-[18px] md:text-[20px] text-white font-[600]" : "text-[15px] md:text-[17px] text-[#141414] font-[400] whitespace-nowrap"
            )}>
                {title}
            </h3>
            {description && (
                <p className="text-[12px] md:text-[13px] text-[#888888] mt-1">{description}</p>
            )}
            {members && members.length > 0 && (
                <ul className="mt-2 text-left w-full">
                    {members.map((name, idx) => (
                        <li key={idx} className="text-[12px] md:text-[13px] text-[#555] flex items-center gap-1.5">
                            <span className="w-1 h-1 bg-[#039CB9] rounded-full shrink-0" />
                            {name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export function OrganizationChart() {
    const [staffMembers, setStaffMembers] = useState<string[]>([]);
    const [teamMembers, setTeamMembers] = useState<Record<string, string[]>>({
        'PBF팀': [],
        'DED팀': [],
        'SW팀': [],
        'PLASTIC팀': [],
    });
    const [openTeams, setOpenTeams] = useState<Record<string, boolean>>({});

    const toggleTeam = (teamName: string) => {
        setOpenTeams(prev => ({
            ...prev,
            [teamName]: !prev[teamName]
        }));
    };

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await fetch('/api/members');
                if (res.ok) {
                    const data: Member[] = await res.json();

                    const staff = data
                        .filter(m => m.category === '직원')
                        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                        .map(m => m.name);

                    const studentResearchers = data
                        .filter(m => m.category === '학생 연구원')
                        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

                    const grouped: Record<string, string[]> = {
                        'PBF팀': [],
                        'DED팀': [],
                        'SW팀': [],
                        'PLASTIC팀': [],
                    };

                    studentResearchers.forEach(member => {
                        if (member.researchAreas && member.researchAreas.length > 0) {
                            member.researchAreas.forEach(area => {
                                if (area === 'PBF' && !grouped['PBF팀'].includes(member.name)) {
                                    grouped['PBF팀'].push(member.name);
                                } else if (area === 'DED' && !grouped['DED팀'].includes(member.name)) {
                                    grouped['DED팀'].push(member.name);
                                } else if (area === 'SW' && !grouped['SW팀'].includes(member.name)) {
                                    grouped['SW팀'].push(member.name);
                                } else if (area === '플라스틱' && !grouped['PLASTIC팀'].includes(member.name)) {
                                    grouped['PLASTIC팀'].push(member.name);
                                }
                            });
                        }
                    });

                    setStaffMembers(staff);
                    setTeamMembers(grouped);
                }
            } catch (error) {
                console.error('Failed to fetch members:', error);
            }
        };

        fetchMembers();
    }, []);

    const teamsRef = useRef<HTMLDivElement>(null);
    const [teamsHeight, setTeamsHeight] = useState(0);

    useEffect(() => {
        if (!teamsRef.current) return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setTeamsHeight(entry.contentRect.height);
            }
        });

        resizeObserver.observe(teamsRef.current);

        return () => {
            resizeObserver.disconnect();
        };
    }, [teamMembers, openTeams]); // Re-measure when content might change

    const teams = [
        { name: "PBF팀" },
        { name: "DED팀" },
        { name: "PLASTIC팀" },
        { name: "SW팀" },
    ];

    return (
        <div className="w-full max-w-[1000px] mx-auto p-4 md:p-10">
            {/* 데스크탑 뷰 */}
            <div className="hidden md:flex flex-col items-center w-full">
                <div className="relative w-full aspect-[2/1] max-w-[1000px]">
                    <Image
                        src="/intro/org_chart_2025.png"
                        alt="Organization Chart"
                        fill
                        className="object-contain"
                        priority
                    />
                </div>
            </div>

            {/* 모바일 뷰 */}
            <div className="flex md:hidden flex-col items-center gap-4">
                <OrgCard title="센터장" isRoot />

                <div className="w-[2px] h-6 bg-gradient-to-b from-[#039CB9] to-[#039CB9]/30 rounded-full" />

                <div className="w-full space-y-2">
                    {/* 연구원 섹션 */}
                    <div className="w-full">
                        <button
                            type="button"
                            onClick={() => toggleTeam('연구원')}
                            className={cn(
                                "w-full flex items-center justify-between px-4 py-3 rounded-[8px] border transition-all",
                                openTeams['연구원']
                                    ? "bg-[#039CB9] text-white border-[#039CB9]"
                                    : "bg-white text-[#141414] border-[#039CB9] hover:bg-[#039CB9]/5"
                            )}
                        >
                            <span className="font-medium text-[15px]">연구원</span>
                            <svg
                                className={cn(
                                    "w-4 h-4 transition-transform duration-200",
                                    openTeams['연구원'] && "rotate-180"
                                )}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        <div
                            className="grid transition-all duration-500"
                            style={{
                                gridTemplateRows: openTeams['연구원'] && staffMembers.length > 0 ? '1fr' : '0fr',
                            }}
                        >
                            <div className="overflow-hidden">
                                <div className="ml-4 pl-3 border-l-2 border-[#039CB9]/30 py-2 space-y-1.5 mt-1">
                                    {staffMembers.map((name, idx) => (
                                        <div
                                            key={idx}
                                            className="text-[13px] text-[#555] flex items-center gap-2"
                                        >
                                            <span className="w-1 h-1 bg-[#039CB9] rounded-full" />
                                            {name}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 학생연구원 헤더 */}
                    <div className="w-full px-4 py-3 rounded-[8px] border border-[#039CB9] bg-[#039CB9]/10">
                        <span className="font-medium text-[15px] text-[#02545E]">학생연구원</span>
                    </div>

                    {/* 팀 섹션 */}
                    {teams.map((team) => {
                        const members = teamMembers[team.name] || [];
                        const isOpen = openTeams[team.name] || false;

                        return (
                            <div key={team.name} className="w-full ml-4">
                                <button
                                    type="button"
                                    onClick={() => toggleTeam(team.name)}
                                    className={cn(
                                        "w-[calc(100%-16px)] flex items-center justify-between px-4 py-3 rounded-[8px] border transition-all",
                                        isOpen
                                            ? "bg-[#039CB9] text-white border-[#039CB9]"
                                            : "bg-white text-[#141414] border-[#039CB9] hover:bg-[#039CB9]/5"
                                    )}
                                >
                                    <span className="font-medium text-[15px]">{team.name}</span>
                                    <svg
                                        className={cn(
                                            "w-4 h-4 transition-transform duration-200",
                                            isOpen && "rotate-180"
                                        )}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                <div
                                    className="grid transition-all duration-500"
                                    style={{
                                        gridTemplateRows: isOpen && members.length > 0 ? '1fr' : '0fr',
                                    }}
                                >
                                    <div className="overflow-hidden">
                                        <div className="ml-4 pl-3 border-l-2 border-[#039CB9]/30 py-2 space-y-1.5 mt-1">
                                            {members.map((name, idx) => (
                                                <div
                                                    key={idx}
                                                    className="text-[13px] text-[#555] flex items-center gap-2"
                                                >
                                                    <span className="w-1 h-1 bg-[#039CB9] rounded-full" />
                                                    {name}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
