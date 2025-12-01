'use client';

import { ActivityFormState } from "../types";
import { useState, DragEvent, ChangeEvent, useRef } from "react";
import  Button  from '@/shared/ui/button';
import Image from 'next/image';

// TODO: utils로 분리 가능할 듯
interface Props {
    formData: ActivityFormState;
    onUpdatedField: (filed: keyof ActivityFormState, value: any) => void;
    maxSizeMB?: number;
}

const ALLOW_EXT = ['.jpeg', '.jpg', '.png'];

export function ActivityFiles({ formData, onUpdatedField, maxSizeMB = 10}: Props) {
    const mainInputRef = useRef<HTMLInputElement>(null);
    const subInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState<boolean>(false);


    // MARK:  영역 진입
    function onDragEnter(e: DragEvent) {
        e.preventDefault(); // 파일 오픈 방지
        e.stopPropagation(); // 버블링 방지
        setIsDragging(true);
    }


    // MARK: - 영역 위에서 움직임
    function onDragOver(e: DragEvent) {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }

    // MARK: - 드롭존 벗어남
    function onDragLeave(e: DragEvent) {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }

    // MARK: - 파일 드롭
    function onDragDrop(e: DragEvent, type: 'main' | 'sub') {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (type === 'main') {
            handleMainImage(e.dataTransfer.files);
        } else {
            handleSubImage(e.dataTransfer.files);
        }
    }

    // MARK: - 파일 선택 버튼
    function openMainFileDialog() {
        mainInputRef.current?.click();
    }

    function openSubFileDialog() {
        subInputRef.current?.click();
    }

    function onChange(e: ChangeEvent<HTMLInputElement>, type: 'main' | 'sub') {
        if (type === 'main') {
            handleMainImage(e.target.files);
        } else {
            handleSubImage(e.target.files)
        }
        e.target.value = "";
    }

    // MARK: 메인 이미지 업로드 핸들러
    function handleMainImage(file: FileList | null) {
        if (!file || file.length === 0) return;
        
        // NOTE: 메인 이미지 1장만
        const mainFile = file[0];
        const err = validateFile(mainFile);
        if (err) {
            alert(err);
            return;
        }
        console.log('메인 이미지:',mainFile.name);

        onUpdatedField('mainImageFile', mainFile);
        onUpdatedField('mainImageUrl', URL.createObjectURL(mainFile));
        console.log('업로드 완료');
        
    }

    // MARK: 추가 이미지 업로드 핸들러
    function handleSubImage(files: FileList | null) {
        if (!files || files.length === 0) return;

        const currentFiles = formData.subImageFiles || [];
        const currentCount = currentFiles.length; // 현재 추가적으로 올라간 파일 개수
        const maxAllowed = 5;

        if (currentCount >= maxAllowed) {
            alert(`이미지는 최대 ${maxAllowed}장까지만 업로드 할 수 있습니다.`);
            return;
        }

        const newFiles: File[] = [];
        const newUrls: string[] = [];

        for (let i = 0; i < files.length && (currentCount + newFiles.length < maxAllowed); i++) {
            const file = files[i];
            const err = validateFile(file)
            if (err) {
                alert(`${file.name}: ${err}`);
                continue;
            }
            newFiles.push(file);
            newUrls.push(URL.createObjectURL(file));
        }

        // 기존 파일과 새 파일 합침
        const updatedFiles = [...currentFiles, ...newFiles];
        const updatedUrls = [...(formData.subImageUrls || []), ...newUrls];

        onUpdatedField('subImageFiles', updatedFiles);
        onUpdatedField('subImageUrls', updatedUrls);
    }

    // MARK: 파일 제거 함수
    function removeFile(index: number, type:'main' | 'sub') {
        if (type === 'main') {
            onUpdatedField('mainImageFile', null);
            onUpdatedField('mainImageUrl', '');
        } else {
            // 서브 이미지
            const currentFiles = formData.subImageFiles || [];
            const currentUrls = formData.subImageUrls || [];
            const updatedFiles = currentFiles.filter((_,i) => i !== index);
            const updatedUrls = currentUrls.filter((_,i) => i !== index);
            onUpdatedField('subImageFiles', updatedFiles);
            onUpdatedField('subImageUrls', updatedUrls);
        }
    }

    // MARK: - 파일 검증
    function validateFile(file: File): string | null {
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
        const extOk = ALLOW_EXT.includes(ext);
        const sizeOk = file.size <= maxSizeMB * 1024 * 1024;

        // 확장자 검증을 우선으로 (HWP 같은 파일은 MIME 타입이 정확하지 않을 수 있음)
        if (!extOk) return "JPEG, JPG, PNG 형식만 업로드할 수 있어요.";
        if (!sizeOk) return `파일은 최대 ${maxSizeMB}MB 까지만 가능합니다.`;
        return null;
    }
    return (
        <>
            {/* MARK: 전체 컨테이너 */}
            <div className="form-section">
                <h1>사진 및 자료 첨부</h1>
                {/* MARK: 대표 이미지 */}
                <section id='activity-main-img'>
                    <label>대표 이미지*</label>
                    {/* MARK: 드롭존 (항상 표시) */}
                    <div
                        id="drop-zone"
                        className={`relative flex flex-col items-center justify-center border border-dashed border-[#DDDDDD] rounded-[11.25px] py-6`}
                        onDragEnter={onDragEnter}
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={(e) => onDragDrop(e, 'main')}
                    >
                        {/* MARK: 오버레이 */}
                        <div className={`${isDragging ? 'absolute inset-0 bg-[#DDDDDD]/80':'hidden'}`}></div>

                        <input
                            ref={mainInputRef}
                            type="file"
                            accept=".jpeg, .jpg, .png"
                            onChange={(e) => onChange(e, 'main')}
                            className="hidden"
                        />

                        {/* MARK: 아이콘 */}
                        <div className="w-[81.625px] h-[59.375px] mb-[6.25px]">
                            <svg xmlns="http://www.w3.org/2000/svg" className="object-cover" viewBox="0 0 66 48" fill="none">
                                <path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="#979797"/>
                            </svg>
                        </div>

                        <p className="text-[17.5px] text-[#737373] mb-1">이미지를 드래그하거나 클릭하여 업로드하세요</p>
                        <p className="text-[15px] text-[#AAAAAA]">JPG, PNG 형식 / 최대 {maxSizeMB}MB</p>

                        <Button status="create" onClick={openMainFileDialog} className="mt-4 px-4 py-2 bg-[#F5F5F5] rounded-[6.25px] text-[17.5px] text-[#737373] hover:bg-[#EEEEEE]">
                            파일 선택
                        </Button>
                    </div>

                    {/* MARK: 이미지 미리보기 (업로드 후 하단에 표시) */}
                    {formData.mainImageUrl && (
                        <div className="mt-4 flex items-center justify-between border rounded-[12.5px] border-[#DDDDDD] py-2 px-3">
                            {/* MARK: 이미지 + 파일명 */}
                            <div className="flex gap-3 items-center">
                                <div className="relative aspect-square w-[125px]">
                                    <Image
                                        src={formData.mainImageUrl}
                                        alt={formData.mainImageFile?.name || '대표 이미지'}
                                        fill
                                        className="object-cover rounded-[6.25px]"
                                        unoptimized
                                    />
                                </div>

                                <div>
                                    <p className="text-[17.5px] font-medium">{formData.mainImageFile?.name || '업로드된 이미지'}</p>
                                    {formData.mainImageFile && <p className="text-[15px] text-[#737373]">{(formData.mainImageFile.size / 1024 / 1024).toFixed(1)}MB</p>}
                                </div>
                            </div>

                            {/* MARK: 삭제 버튼 */}
                            <button
                                onClick={() => removeFile(0, 'main')}
                                className="text-[#979797] hover:text-[#737373] transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 6L6 18M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>
                    )}
                </section>

                {/* MARK: 추가 이미지 */}
                <section id='activity-sub-img'>
                    <label>추가이미지(최대 5개)</label>
                    {/* 업로드 섹션 vs 업로드 섹션 + 파일 리스트 */}
                    {/* 5개 이상이면 업로드 섹션 숨김 */}
                    
                    {(0 <= formData.subImageUrls.length && formData.subImageUrls.length <= 5) && (
                        <div id="drop-zone" 
                        className={`relative flex flex-col items-center justify-center border border-dashed border-[#DDDDDD] rounded-[11.25px] py-6`}
                        onDragEnter={onDragEnter}
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={(e) => onDragDrop(e, 'sub')}
                    >   
                        {/* MARK: 오버레이 */}
                        <div className={`${isDragging ? 'absolute inset-0 bg-[#DDDDDD]/80':'hidden'}`}></div>

                        <input
                            ref={subInputRef}
                            type="file"
                            multiple
                            accept=".jpeg, .jpg, .png"
                            onChange={(e) => onChange(e, 'sub')}
                            className="hidden"
                        />

                        {/* MARK: 아이콘 */}
                        <div className="w-[81.625px] h-[59.375px] mb-[6.25px]">
                            <svg xmlns="http://www.w3.org/2000/svg" className="object-cover" viewBox="0 0 66 48" fill="none">
                                <path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="#979797"/>
                            </svg>
                        </div>

                        <h1 className="drag-zone-title">추가 이미지나 파일을 업로드 하세요</h1>
                        <p className="drag-zone-des">활동 과정이나 결과물 사진을 추가해주세요</p>

                        <Button status="create" onClick={openSubFileDialog}>파일 선택</Button>
                    </div>
                    )}

                    {/* 업로드된 이미지 미리보기 */}
                    {formData.subImageUrls && formData.subImageUrls.length > 0 && (
                        <div className="mt-4 space-y-3">
                            <h3 className="font-medium text-gray-700">업로드된 이미지 ({formData.subImageUrls.length}/5)</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                {formData.subImageUrls.map((url, index) => (
                                    <div key={index} className="relative aspect-square border border-gray-200 rounded-lg overflow-hidden group">
                                        <Image
                                            src={url}
                                            alt={`추가 이미지 ${index + 1}`}
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />

                                        {/* 파일 정보 오버레이 */}
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                                            <p className="truncate">{formData.subImageFiles[index]?.name}</p>
                                            <p>
                                                {formData.subImageFiles[index] &&
                                                (formData.subImageFiles[index].size / 1024 / 1024).toFixed(1)}MB
                                            </p>
                                        </div>

                                        {/* 삭제 버튼 */}
                                        <button
                                            onClick={() => removeFile(index, 'sub')}
                                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
