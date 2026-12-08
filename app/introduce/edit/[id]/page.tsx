'use client';

import { isStorageUrl } from '@/shared/lib/storage-url';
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

    // 연구 분야 영어 표시명 변환
    const getDisplayName = (area: string) => {
        if (area === '플라스틱') return 'PLASTIC';
        return area;
    };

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

            const token = localStorage.getItem('token');
            const res = await fetch(`/api/members/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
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
                    description="스마트 3D프린팅 연구소의 구성원을 소개합니다"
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
                        
                        {/* Drop Zone */}
                        <div 
                            className="border border-dashed border-[#ddd] rounded-lg p-6 flex flex-col items-center justify-center bg-white hover:bg-[#fafafa] transition-colors cursor-pointer"
                            onClick={() => inputRef.current?.click()}
                        >
                            <input
                                ref={inputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            <div className="w-[65px] h-[48px] mb-2 text-[#979797]">
                                <svg viewBox="0 0 66 48" fill="none" className="w-full h-full">
                                    <path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="currentColor"/>
                                </svg>
                            </div>
                            <p className="text-sm text-[#737373] mb-1">이미지를 드래그하거나 클릭하여 업로드하세요</p>
                            <p className="text-xs text-[#aaa]">JPG, PNG 형식</p>
                            <Button type="button" status="cancle" className="mt-4 bg-[#F5F5F5] text-[#737373] hover:bg-[#EEEEEE] px-4 py-2 rounded border-none">
                                파일 선택
                            </Button>
                        </div>

                        {/* File List Item */}
                        {previewImage && (
                            <div className="mt-4 flex items-center justify-between border rounded-[10px] border-[#DDDDDD] py-2 px-3">
                                <div className="flex gap-3 items-center">
                                    <div className="relative aspect-square w-[60px] h-[60px]">
                                        <Image 
                                            src={previewImage} 
                                            alt="Preview" 
                                            fill 
                                            className="object-cover rounded-[5px]" 
                                            unoptimized={isStorageUrl(previewImage)}
                                        />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">{formData.file?.name || '기존 이미지'}</p>
                                        {formData.file && <p className="text-xs text-[#737373]">{(formData.file.size / 1024 / 1024).toFixed(1)}MB</p>}
                                    </div>
                                </div>
                                <button type="button" onClick={removeFile} className="w-[24px] h-[24px] text-[#979797] hover:text-red-500 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            </div>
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
                                            unoptimized={isStorageUrl(currentMemberForPreview.imageUrl)}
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
                                                        {getDisplayName(area)}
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
