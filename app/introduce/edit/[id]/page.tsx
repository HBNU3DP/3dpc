'use client';

import { useRef, useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { HeroBackground } from "@/widgets/hero-background";
import Button from '@/shared/ui/button';
import Image from 'next/image';
import { cn } from '@/shared/lib/utils';
import { LoadingOverlay } from '@/shared/ui/skeleton';
import { Member, ResearchAreaType, RESEARCH_AREAS } from '@/types';

const PREVIEW_MOCK: Member = {
    postId: 'preview',
    id: 'preview',
    type: 'member',
    category: '연구원',
    name: '이름',
    team: '소속 팀',
    email: '',
    imageUrl: '',
    createdAt: '',
    updatedAt: ''
};

export default function MemberEditPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    
    const inputRef = useRef<HTMLInputElement>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
    
    const [formData, setFormData] = useState({
        name: '',
        category: '연구원' as '교수' | '연구원' | '학생 연구원' | '졸업자',
        team: '',
        email: '',
        researchAreas: [] as ResearchAreaType[],
        file: null as File | null,
    });

    // 기존 멤버 데이터 로드
    useEffect(() => {
        const fetchMember = async () => {
            try {
                const res = await fetch(`/api/members/${id}`);
                if (!res.ok) {
                    alert('멤버 정보를 불러올 수 없습니다.');
                    router.push('/introduce');
                    return;
                }
                const member: Member = await res.json();
                
                setFormData({
                    name: member.name || '',
                    category: member.category as any || '연구원',
                    team: member.team || '',
                    email: member.email || '',
                    researchAreas: member.researchAreas || [],
                    file: null,
                });
                setOriginalImageUrl(member.imageUrl || '');
                setPreviewImage(member.imageUrl || null);
            } catch (error) {
                console.error('Fetch error:', error);
                alert('멤버 정보를 불러오는 중 오류가 발생했습니다.');
                router.push('/introduce');
            } finally {
                setIsFetching(false);
            }
        };

        if (id) {
            fetchMember();
        }
    }, [id, router]);

    const getResearchAreaStyle = (area: string) => {
        switch (area) {
            case '플라스틱': return 'bg-[#FEF3C7] text-[#B45309]';
            case 'PBF': return 'bg-[#DBEAFE] text-[#1D4ED8]';
            case 'DED': return 'bg-[#D1FAE5] text-[#047857]';
            case 'SW': return 'bg-[#EDE9FE] text-[#6D28D9]';
            default: return 'bg-[#F3F4F6] text-[#4B5563]';
        }
    };

    const toggleResearchArea = (area: ResearchAreaType) => {
        setFormData(prev => ({
            ...prev,
            researchAreas: prev.researchAreas.includes(area)
                ? prev.researchAreas.filter(a => a !== area)
                : [...prev.researchAreas, area]
        }));
    };

    const categories = ['교수', '연구원', '학생 연구원', '졸업자'];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormData({ ...formData, file });
            const objectUrl = URL.createObjectURL(file);
            setPreviewImage(objectUrl);
        }
    };

    const removeFile = () => {
        setFormData({ ...formData, file: null });
        setPreviewImage(originalImageUrl || null);
        if (inputRef.current) inputRef.current.value = '';
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.category) {
            alert('이름과 카테고리는 필수입니다.');
            return;
        }

        try {
            setIsLoading(true);

            let imageUrl = originalImageUrl;
            if (formData.file) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', formData.file);
                uploadFormData.append('domain', 'member');

                const uploadRes = await fetch('/api/upload', {
                    method: 'POST',
                    body: uploadFormData,
                });

                if (!uploadRes.ok) throw new Error('이미지 업로드 실패');
                const uploadData = await uploadRes.json();
                imageUrl = uploadData.file.url;
            }

            const payload = {
                name: formData.name,
                category: formData.category,
                team: formData.team,
                email: formData.email,
                researchAreas: formData.category === '학생 연구원' ? formData.researchAreas : [],
                imageUrl,
            };

            const res = await fetch(`/api/members/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('수정 실패');

            alert('수정되었습니다!');
            router.push('/introduce');
        } catch (error) {
            console.error('Submit error:', error);
            alert('수정 중 오류가 발생했습니다.');
        } finally {
            setIsLoading(false);
        }
    };

    const currentMemberForPreview: Member = {
        ...PREVIEW_MOCK,
        name: formData.name || '이름',
        category: formData.category,
        team: formData.team || '',
        email: formData.email || '',
        imageUrl: previewImage || '',
    };

    if (isFetching) {
        return <LoadingOverlay message="멤버 정보 로딩 중..." />;
    }

    return (
        <>
            {isLoading && <LoadingOverlay message="저장 중..." />}
            
            <header>
                <HeroBackground
                    title="소개"
                    description="스마트 3D프린팅 센터의 구성원을 소개합니다"
                />
                <div className='flex flex-col items-center my-14'>
                    <p className="section-title-en">MANAGEMENT</p>
                    <h1 className="section-title-ko">구성원 정보 수정</h1>
                    <p className="section-description">구성원 정보를 수정해주세요</p>
                </div>
            </header>

            <main className="w-full max-w-[1124px] mx-auto px-4 flex flex-col md:flex-row gap-10 mb-20">
                {/* 폼 영역 */}
                <section className="flex-1 flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-[20px] border border-[#EFEFEF]">
                        <h3 className="font-bold text-lg mb-4 text-[#111]">기본 정보</h3>
                        
                        <div className="flex flex-col gap-4">
                            {/* 이름 */}
                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-[#555]">이름 *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="이름을 입력하세요"
                                    className="input-filed w-full"
                                />
                            </div>

                            {/* 카테고리 */}
                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-[#555]">카테고리 *</label>
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, category: cat as any })}
                                            className={cn(
                                                "px-4 py-2 rounded-[9px] text-sm transition-all border",
                                                formData.category === cat
                                                    ? "bg-[#039CB9] text-white border-[#039CB9] font-medium shadow-sm"
                                                    : "bg-white text-[#555] border-[#eee] hover:bg-[#f9f9f9]"
                                            )}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 연구 분야 선택 (학생 연구원만) */}
                            {formData.category === '학생 연구원' && (
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-[#555]">연구 분야</label>
                                    <p className="text-xs text-[#888] mb-2">해당하는 연구 분야를 모두 선택해주세요 (다중 선택 가능)</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {RESEARCH_AREAS.map((area) => {
                                            const isSelected = formData.researchAreas.includes(area);
                                            return (
                                                <button
                                                    key={area}
                                                    type="button"
                                                    onClick={() => toggleResearchArea(area)}
                                                    className={cn(
                                                        "flex items-center justify-between px-4 py-3 rounded-[9px] text-sm transition-all border",
                                                        isSelected
                                                            ? "border-[#039CB9] bg-[#039CB9]/5"
                                                            : "border-[#DDDDDD] bg-white hover:border-[#039CB9]/50"
                                                    )}
                                                >
                                                    <span className={isSelected ? "text-[#039CB9] font-medium" : "text-[#555]"}>
                                                        {area}
                                                    </span>
                                                    {isSelected && (
                                                        <svg className="w-5 h-5 text-[#039CB9]" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4">
                                {/* 소속 팀 */}
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-[#555]">소속 팀</label>
                                    <input
                                        type="text"
                                        value={formData.team}
                                        onChange={(e) => setFormData({ ...formData, team: e.target.value })}
                                        placeholder="예: PBF팀, SW팀"
                                        className="input-filed w-full"
                                    />
                                </div>

                                {/* 이메일 */}
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-[#555]">이메일</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="example@hanbat.ac.kr"
                                        className="input-filed w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 사진 업로드 */}
                    <div className="bg-white p-6 rounded-[20px] border border-[#EFEFEF]">
                        <h3 className="font-bold text-lg mb-4 text-[#111]">프로필 사진</h3>
                        
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        {previewImage ? (
                            <div className="relative w-[120px] h-[150px] rounded-[8px] overflow-hidden border border-[#eee]">
                                <Image
                                    src={previewImage}
                                    alt="preview"
                                    fill
                                    className="object-cover"
                                    unoptimized={previewImage.includes('amazonaws.com')}
                                />
                                <button
                                    type="button"
                                    onClick={removeFile}
                                    className="absolute top-1 right-1 w-[24px] h-[24px] text-[#979797] hover:text-red-500 transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => inputRef.current?.click()}
                                className="w-[120px] h-[150px] border-2 border-dashed border-[#ddd] rounded-[8px] flex flex-col items-center justify-center text-[#888] hover:border-[#039CB9] hover:text-[#039CB9] transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                    <polyline points="17 8 12 3 7 8"/>
                                    <line x1="12" y1="3" x2="12" y2="15"/>
                                </svg>
                                <span className="text-xs mt-2">사진 업로드</span>
                            </button>
                        )}
                    </div>

                    {/* 버튼 영역 */}
                    <div className="flex justify-end gap-3 mt-4">
                        <Button
                            status="cancle"
                            onClick={() => router.push('/introduce')}
                            className="px-6 py-2.5"
                        >
                            취소
                        </Button>
                        <Button
                            status="create"
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="px-6 py-2.5"
                        >
                            {isLoading ? '저장 중...' : '수정 완료'}
                        </Button>
                    </div>
                </section>

                {/* 미리보기 */}
                <section className="md:w-[320px]">
                    <div className="sticky top-24">
                        <h3 className="font-bold text-lg mb-4 text-[#111]">미리보기</h3>
                        <div className="bg-[#f8f9fa] p-8 rounded-[20px] border border-[#EFEFEF] flex justify-center items-center">
                            <div className="flex flex-col w-[240px] h-[280px] bg-[#039CB908] rounded-[12px] border border-[#EFEFEF]/50 shadow-sm transition-all hover:shadow-md bg-white">
                                {/* 이미지 영역 */}
                                <div className="w-full flex justify-center pt-5 pb-2">
                                     <div className={cn(
                                        "relative w-[100px] h-[120px] rounded-[4px] overflow-hidden",
                                        currentMemberForPreview.imageUrl ? "bg-[#F5F5F5]" : "bg-transparent"
                                    )}>
                                        <Image
                                            src={currentMemberForPreview.imageUrl || '/intro/none-photo.png'}
                                            alt={currentMemberForPreview.name || 'Name'}
                                            fill
                                            className="object-cover"
                                            unoptimized={currentMemberForPreview.imageUrl?.includes('amazonaws.com')}
                                        />
                                    </div>
                                </div>
                                {/* 텍스트 정보 */}
                                <div className="flex flex-col px-3 pb-3 flex-1 justify-between items-center text-center">
                                    <div className="flex flex-col items-center w-full">
                                        <div className="flex items-center justify-center gap-2 mb-1">
                                            <span className="font-bold text-[16px] text-[#141414] whitespace-nowrap">
                                                {currentMemberForPreview.name || '이름'}
                                            </span>
                                        </div>
                                        {currentMemberForPreview.team && (
                                            <p className="text-[12px] text-[#039CB9] font-medium mb-0.5">{currentMemberForPreview.team}</p>
                                        )}
                                        {/* 미리보기 연구 분야 뱃지 */}
                                        {formData.category === '학생 연구원' && formData.researchAreas.length > 0 && (
                                            <div className="flex flex-wrap justify-center gap-1.5 mt-2">
                                                {formData.researchAreas.map((area) => (
                                                    <span 
                                                        key={area} 
                                                        className={cn(
                                                            "inline-flex items-center px-2.5 py-1 rounded-[6px] text-[11px] font-semibold",
                                                            getResearchAreaStyle(area)
                                                        )}
                                                    >
                                                        {area}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        <div className="h-3"/>
                                    </div>
                                    {currentMemberForPreview.email && (
                                        <div className="w-full pt-2 border-t border-[#039CB9]/10 mt-1 flex justify-center">
                                            <div className="text-[11px] text-[#888888] flex items-center gap-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                                                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                                                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                                                </svg>
                                                <span className="truncate">{currentMemberForPreview.email}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
