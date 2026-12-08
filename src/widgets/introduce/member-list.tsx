import { isStorageUrl } from '@/shared/lib/storage-url';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { cn } from '@/shared/lib/utils';
import { Member } from '@/types'; 
import Button from '@/shared/ui/button';


type Category = '교수' | '연구원' | '학생 연구원' | '졸업자';
const CATEGORIES: Category[] = ['교수', '연구원', '학생 연구원', '졸업자'];

function MemberCard({ 
    member, 
    isAdmin = false, 
    onEdit, 
    onDelete 
}: { 
    member: Member; 
    isAdmin?: boolean;
    onEdit?: (member: Member) => void;
    onDelete?: (member: Member) => void;
}) {
    // 이스터에그..
    const [clickCount, setClickCount] = useState(0);
    const [showEasterEgg, setShowEasterEgg] = useState(false);

    // 연구 분야 영어 표시명 변환
    const getDisplayName = (area: string) => {
        if (area === '플라스틱') return 'PLASTIC';
        return area;
    };

    // 연구 분야별 색상 (사이트와 어울리는 조화로운 색상)
    const getResearchAreaStyle = (area: string) => {
        switch (area) {
            case '플라스틱': return 'bg-[#FEF3C7] text-[#B45309]';  // 따뜻한 황색
            case 'PBF': return 'bg-[#DBEAFE] text-[#1D4ED8]';       // 시원한 청색
            case 'DED': return 'bg-[#D1FAE5] text-[#047857]';       // 자연스러운 녹색
            case 'SW': return 'bg-[#EDE9FE] text-[#6D28D9]';        // 모던한 보라
            default: return 'bg-[#F3F4F6] text-[#4B5563]';
        }
    };

    // 이스터에그..
    const handleNameClick = () => {
        if (member.name === '사민경') {
            const newCount = clickCount + 1;
            setClickCount(newCount);
            
            if (newCount >= 7) {
                setShowEasterEgg(true);
                setClickCount(0);
                // 1.5초 후 자동으로 사라짐
                setTimeout(() => setShowEasterEgg(false), 1500);
            }
        }
    };

    return (
        <div className={cn(
            "flex flex-col w-[240px] max-w-[calc(50%-10px)] sm:max-w-none bg-[#039CB908] rounded-[12px] border border-[#EFEFEF]/50",
            isAdmin ? "h-[320px]" : "h-[280px]"
        )}>
            {/* 갑툭튀 이스터에그.. */}
            {showEasterEgg && (
                <div 
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 pointer-events-none"
                    style={{ animation: 'jumpscare 0.15s ease-out forwards' }}
                >
                    <Image 
                        src="/poo.webp" 
                        alt="💩" 
                        width={600} 
                        height={600}
                        className="w-[80vw] h-[80vw] max-w-[600px] max-h-[600px] object-contain"
                        style={{ animation: 'scaleUp 0.15s ease-out forwards' }}
                    />
                    <style jsx global>{`
                        @keyframes jumpscare {
                            0% { opacity: 0; }
                            100% { opacity: 1; }
                        }
                        @keyframes scaleUp {
                            0% { transform: scale(0); }
                            70% { transform: scale(1.2); }
                            100% { transform: scale(1); }
                        }
                    `}</style>
                </div>
            )}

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
                        unoptimized={isStorageUrl(member.imageUrl)}
                    />
                </div>
            </div>

            {/* MARK: - 텍스트 정보 */}
            <div className="flex flex-col px-3 pb-3 flex-1 justify-between items-center text-center">
                <div className="flex flex-col items-center w-full">
                    <div className="flex items-center justify-center gap-2 mb-1">
                        <span 
                            className={cn(
                                "font-bold text-[16px] text-[#141414] whitespace-nowrap",
                                member.name === '사민경' && "select-none"
                            )}
                            onClick={handleNameClick}
                        >
                            {member.name}
                        </span>
                    </div>
                    
                    {member.team && (
                        <p className="text-[12px] text-[#039CB9] font-medium mb-0.5">{member.team}</p>
                    )}

                    {/* MARK: - 연구 분야 뱃지 (학생 연구원만) */}
                    {member.category === '학생 연구원' && member.researchAreas && member.researchAreas.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1.5 mt-2">
                            {member.researchAreas.map((area) => (
                                <span 
                                    key={area} 
                                    className={cn(
                                        "inline-flex items-center px-2.5 py-1 rounded-[6px] text-[11px] font-semibold",
                                        getResearchAreaStyle(area)
                                    )}
                                >
                                    {getDisplayName(area)}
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

                {/* MARK: - 관리자 수정/삭제 버튼 */}
                {isAdmin && (
                    <div className="flex gap-2 mt-2">
                        <button
                            type="button"
                            onClick={() => onEdit?.(member)}
                            className="flex-1 px-2 py-1.5 text-[11px] text-[#039CB9] bg-[#039CB9]/10 rounded-[6px] hover:bg-[#039CB9]/20 transition-colors"
                        >
                            수정
                        </button>
                        <button
                            type="button"
                            onClick={() => onDelete?.(member)}
                            className="flex-1 px-2 py-1.5 text-[11px] text-red-500 bg-red-50 rounded-[6px] hover:bg-red-100 transition-colors"
                        >
                            삭제
                        </button>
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

    // 멤버 삭제 핸들러
    const handleDelete = async (member: Member) => {
        if (!confirm(`정말 "${member.name}"님을 삭제하시겠습니까?`)) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/members/${member.id}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (res.ok) {
                setMembers(prev => prev.filter(m => m.id !== member.id));
                alert('삭제되었습니다.');
            } else {
                alert('삭제에 실패했습니다.');
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert('삭제 중 오류가 발생했습니다.');
        }
    };

    // 멤버 수정 핸들러
    const handleEdit = (member: Member) => {
        router.push(`/introduce/edit/${member.id}`);
    };

    
    const filteredMembers = members
        .filter(m => m.category === activeCategory)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    return (
        <div className="w-full max-w-[1124px] mx-auto px-4 mt-10">
            {/* MARK: - 탭 네비게이션 */}
            <div className="flex flex-col">
                <div className="relative flex w-full justify-between items-center overflow-x-auto pb-3 scrollbar-hide">
                    {CATEGORIES.map((category, index) => (
                        <button
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            className={cn(
                                "flex-1 text-center w-full text-[16px] md:text-[18px] font-medium pb-1 transition-all duration-300 whitespace-nowrap relative z-10",
                                activeCategory === category 
                                    ? "text-[#039CB9] font-bold scale-105" 
                                    : "text-[#888888] hover:text-[#555555]"
                            )}
                        >
                            {category}
                        </button>
                    ))}
                    {/* 프리미엄 슬라이딩 인디케이터 */}
                    <div 
                        className="absolute bottom-0 h-[3px] rounded-full z-10"
                        style={{
                            width: `${100 / CATEGORIES.length}%`,
                            left: `${(CATEGORIES.indexOf(activeCategory) / CATEGORIES.length) * 100}%`,
                            background: 'linear-gradient(90deg, #039CB9 0%, #06B6D4 50%, #039CB9 100%)',
                            boxShadow: '0 2px 8px rgba(3, 156, 185, 0.3)',
                            transition: 'left 0.3s ease-out'
                        }}
                    />
                    {/* 배경 트랙 */}
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#EFEFEF] rounded-full" />
                </div>
            </div>

            <div className="flex flex-wrap justify-start gap-5 mt-10 min-h-[200px]">
                {isLoading ? (
                    <div className="w-full py-20 text-center text-[#888888]">
                        로딩 중...
                    </div>
                ) : filteredMembers.length > 0 ? (
                    filteredMembers.map((member) => (
                        <MemberCard 
                            key={member.id} 
                            member={member} 
                            isAdmin={isAdmin}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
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
