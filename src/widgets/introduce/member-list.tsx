import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { cn } from '@/shared/lib/utils';
import { Member } from '@/types'; 
import Button from '@/shared/ui/button';


type Category = '교수' | '연구원' | '학생 연구원' | '졸업자';
const CATEGORIES: Category[] = ['교수', '연구원', '학생 연구원', '졸업자'];

function MemberCard({ member }: { member: Member }) {
    const getResearchAreaColor = (area: string) => {
        switch (area) {
            case '플라스틱': return 'bg-[#10B981]/10 text-[#059669] border-[#10B981]/20';
            case 'PBF': return 'bg-[#3B82F6]/10 text-[#2563EB] border-[#3B82F6]/20';
            case 'DED': return 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/20';
            case 'SW': return 'bg-[#8B5CF6]/10 text-[#7C3AED] border-[#8B5CF6]/20';
            default: return 'bg-[#6B7280]/10 text-[#4B5563] border-[#6B7280]/20';
        }
    };

    return (
        <div className="flex flex-col w-[240px] max-w-[calc(50%-10px)] sm:max-w-none h-[280px] bg-[#039CB908] rounded-[12px] border border-[#EFEFEF]/50">
            {/* MARK: - 연구원 사진 */}
            <div className="w-full flex justify-center pt-5 pb-2">
                <div className={cn(
                    "relative w-[100px] h-[120px] rounded-[4px] overflow-hidden",
                    member.imageUrl ? "bg-[#F5F5F5]" : "bg-transparent"
                )}>
                    <Image
                        src={member.imageUrl || '/intro/none-photo.png'}
                        alt={member.name}
                        fill
                        className="object-cover"
                        unoptimized={member.imageUrl?.includes('amazonaws.com')}
                    />
                </div>
            </div>

            {/* MARK: - 텍스트 정보 */}
            <div className="flex flex-col px-3 pb-3 flex-1 justify-between items-center text-center">
                <div className="flex flex-col items-center w-full">
                    <div className="flex items-center justify-center gap-2 mb-1">
                        <span className="font-bold text-[16px] text-[#141414] whitespace-nowrap">{member.name}</span>
                    </div>
                    
                    {member.team && (
                        <p className="text-[12px] text-[#039CB9] font-medium mb-0.5">{member.team}</p>
                    )}

                    {/* MARK: - 연구 분야 뱃지 (학생 연구원만) */}
                    {member.category === '학생 연구원' && member.researchAreas && member.researchAreas.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1 mt-1.5">
                            {member.researchAreas.map((area) => (
                                <span 
                                    key={area} 
                                    className={cn(
                                        "px-2 py-0.5 text-[10px] font-medium rounded-full border",
                                        getResearchAreaColor(area)
                                    )}
                                >
                                    {area}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                
                {member.email && (
                    <div className="w-full pt-2 border-t border-[#039CB9]/10 mt-1 flex justify-center">
                        <a href={`mailto:${member.email}`} className="text-[11px] text-[#888888] flex items-center gap-1 hover:text-[#039CB9] transition-colors max-w-full">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                                <rect width="20" height="16" x="2" y="4" rx="2"/>
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                            </svg>
                            <span className="truncate">{member.email}</span>
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
}

export function MemberList() {
    const router = useRouter();
    const [activeCategory, setActiveCategory] = useState<Category>('교수');
    const [members, setMembers] = useState<Member[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    
    useEffect(() => {
        const updateAuthState = () => {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    const user = JSON.parse(userStr);
                    setIsAdmin(user.role === 'admin');
                } catch {
                    setIsAdmin(false);
                }
            } else {
                setIsAdmin(false);
            }
        };
        
        updateAuthState();
        window.addEventListener('storage', updateAuthState);
        return () => window.removeEventListener('storage', updateAuthState);
    }, []);

    const fetchMembers = async () => {
        try {
            setIsLoading(true);
            const res = await fetch('/api/members');
            if (res.ok) {
                const data = await res.json();
                setMembers(data);
            }
        } catch (error) {
            console.error('Failed to fetch members:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, []);

    
    const filteredMembers = members
        .filter(m => m.category === activeCategory)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    return (
        <div className="w-full max-w-[1124px] mx-auto px-4 mt-10">
            {/* MARK: - 탭 네비게이션 */}
            <div className="flex flex-col">
                <div className="flex w-full justify-between items-center overflow-x-auto pb-2 scrollbar-hide">
                    {CATEGORIES.map((category) => (
                        <button
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            className={cn(
                                "flex-1 text-center w-full text-[16px] md:text-[18px] font-medium pb-2 transition-all whitespace-nowrap",
                                activeCategory === category 
                                    ? "text-[#039CB9] font-bold" 
                                    : "text-[#888888] hover:text-[#555555]"
                            )}
                        >
                            {category}
                        </button>
                    ))}
                </div>
                
                <div className="w-full h-[3px] bg-gradient-to-r from-[#039CB9] to-[#039CB900] opacity-80" />
            </div>

            <div className="flex flex-wrap justify-center sm:justify-start gap-5 mt-10 min-h-[200px]">
                {isLoading ? (
                    <div className="w-full py-20 text-center text-[#888888]">
                        로딩 중...
                    </div>
                ) : filteredMembers.length > 0 ? (
                    filteredMembers.map((member) => (
                        <MemberCard key={member.id} member={member} />
                    ))
                ) : (
                    <div className="w-full py-20 text-center text-[#888888]">
                        등록된 구성원이 없습니다.
                    </div>
                )}
            </div>

            {/* MARK: - 관리자 등록 버튼 */}
            {isAdmin && (
                <footer className="relative flex justify-center mt-10">
                    <Button 
                        status="create" 
                        className="absolute right-0"
                        onClick={() => router.push('/introduce/register')}
                    >
                        + 구성원 등록
                    </Button>
                </footer>
            )}
        </div>
    );
}
