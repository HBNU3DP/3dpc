'use client';

import { ApplicaionFormState }  from '@/features/solution/types';
import { InputField } from '@/shared/ui/input';
import { Dropdown } from '@/shared/ui/dropdown';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { Calendar } from '@/shared/ui/calendar';
import  Image  from 'next/image';
import { format } from 'date-fns';
import StarterKit from '@tiptap/starter-kit';
import { useEditor, EditorContent } from '@tiptap/react'
import { useState, DragEvent, ChangeEvent, useRef } from "react";
import Button from '@/shared/ui/button';
import { ko } from 'date-fns/locale';

const ALLOWED_MIME = ["image/jpeg", "image/png"];
const ALLOW_EXT = ['.jpg','.jpeg', '.png']
const publicOptions = [
    { value: 'open', label: '공개' },
    { value: 'close', label: '비공개' }
]

interface Props {
    formData: ApplicaionFormState;
    onUpdatedField: (filed: keyof ApplicaionFormState, value: any) => void;
    maxSizeMB?: number;
}

export function ApplicaionForm({formData, onUpdatedField, maxSizeMB = 10}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState<boolean>(false); // 드래그 상태
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]); // 업로드된 파일 목록

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

    // MARK: - 날짜 상태 관리
    const [startDate, setStartDate] = useState<Date | undefined>(formData.startDate ? new Date(formData.startDate) : undefined);
    const [endDate, setEndDate] = useState<Date | undefined>(formData.endDate ? new Date(formData.endDate) : undefined);

    const editor = useEditor({
        extensions: [
            StarterKit,
        ],
        content: formData.content,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onUpdatedField('content', editor.getHTML());
        },
    });
    // MARK: - 확장자 검증
    function validateFile(file: File): string | null {
        const mimeOk = ALLOWED_MIME.includes(file.type);
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
        const extOk = ALLOW_EXT.includes(ext);
        const sizeOk = file.size <= maxSizeMB * 1024 * 1024;

        if (!mimeOk || !extOk) return "JPG, JPEG, PNG 형식만 업로드할 수 있어요.";
        if (!sizeOk) return `파일은 최대 ${maxSizeMB}MB 까지만 가능합니다.`;
        return null;
    }

    function handleFile(files: FileList | null) {
        if (!files || files.length === 0) return;

        const file = files[0];
        const err = validateFile(file);
            if (err) {
                alert(err);
            return;
        }

        setImageFile(file);
        const nextUrl = URL.createObjectURL(file);
        setImagePreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextUrl;
        })

        //  File 객체를 formData에 저장 (게시/임시저장 시 S3 업로드)
        onUpdatedField('imageFile', file);
        // imageUrl은 업로드 후 S3 URL로 설정되므로 여기서는 설정하지 않음
    }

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
    function onDragDrop(e: DragEvent) {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        handleFile(e.dataTransfer.files);
    }

    // MARK: - 파일 선택 버튼
    function openFileDialog() {
        inputRef.current?.click();
    }

    function onChange(e: ChangeEvent<HTMLInputElement>) {
        handleFile(e.target.files);
        // 선택 후 같은 파일을 다시 고를 수 있도록 value 초기화 (옵션)
        e.target.value = "";
    }

    

    return (
        <div className='form-section'>
            <h1>적용 사례 정보 입력</h1>

            <div className='flex gap-[25px]'>
                <section id='app-title' className='flex-1'>
                    <label>제목 *</label>
                    <InputField
                        placeholder='사례 제목을 입력하세요'
                        value={formData.title}
                        onChange={(e) => onUpdatedField('title', e.target.value)}
                    />
                </section>

                <section id='app-public' className='flex-1'>
                    <label>공개 여부*</label>
                    <Dropdown
                        options={publicOptions}
                        value={formData.publishStatus === 'published' ? 'open' : 'close'}
                        onChange={(value) => onUpdatedField('publishStatus', value === 'open' ? 'published' : 'private')}
                    />
                </section>
            </div>

            <section id="app-summary">
                <label>요약</label>
                <textarea
                    className='resize-none h-[100px] input-filed'
                    placeholder='사례에 대한 간단한 설명을 입력하세요'
                    value={formData.summary}
                    onChange={(e) => onUpdatedField('summary',e.target.value)}
                />
            </section>

            <div className='flex gap-[25px]'>
                <section id='app-keyword' className='flex-1'>
                    <label>키워드 *</label>
                    <InputField
                        placeholder='키워드를 쉼표로 구분'
                        value={formData.keywords}
                        onChange={(e) => onUpdatedField('keywords',e.target.value)}
                    />
                </section>

                <section id='app-partner' className='flex-1'>
                    <label>협력사 *</label>
                    <InputField
                        placeholder='협력사명을 입력하세요'
                        value={formData.partner}
                        onChange={(e) => onUpdatedField('partner',e.target.value)}
                    />
                </section>
            </div>

            <div className='grid grid-cols-2 gap-[25px]'>
                <section>
                    <label>시작일 *</label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <button className="relative input-filed flex justify-between items-center">
                                <span>
                                    { startDate ? format(startDate,'yyyy-MM-dd') : '연도 - 월 - 일'}
                                </span>

                                <div className="relative aspect-[13.5/15] w-[13.5px]">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                        <path d="M1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H2.25V0.75C2.25 0.5375 2.32188 0.359375 2.46563 0.215625C2.60938 0.071875 2.7875 0 3 0C3.2125 0 3.39062 0.071875 3.53438 0.215625C3.67813 0.359375 3.75 0.5375 3.75 0.75V1.5H9.75V0.75C9.75 0.5375 9.82188 0.359375 9.96563 0.215625C10.1094 0.071875 10.2875 0 10.5 0C10.7125 0 10.8906 0.071875 11.0344 0.215625C11.1781 0.359375 11.25 0.5375 11.25 0.75V1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V6H1.5V13.5Z" fill="#1C1B1F"/>
                                    </svg>
                                </div>
                            </button>
                        </PopoverTrigger>
                        <PopoverContent className='w-auto p-0' align='start'>
                            <Calendar
                                mode='single'
                                selected={startDate}
                                onSelect={(date) => {
                                    setStartDate(date);
                                    onUpdatedField('startDate', date ? format(date, 'yyyy-MM-dd') : '');
                                }}
                                locale={ko}
                                modifiersStyles={{
                                    today: {
                                        backgroundColor: 'transparent',
                                    }
                                }}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </section>

                <section id='app-date'>
                    <label>종료일 *</label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <button className="relative input-filed flex justify-between items-center">
                                <span>
                                    {endDate ? format(endDate,'yyyy-MM-dd') : '연도 - 월 - 일'}
                                </span>

                                <div className="relative aspect-[13.5/15] w-[13.5px]">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                        <path d="M1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H2.25V0.75C2.25 0.5375 2.32188 0.359375 2.46563 0.215625C2.60938 0.071875 2.7875 0 3 0C3.2125 0 3.39062 0.071875 3.53438 0.215625C3.67813 0.359375 3.75 0.5375 3.75 0.75V1.5H9.75V0.75C9.75 0.5375 9.82188 0.359375 9.96563 0.215625C10.1094 0.071875 10.2875 0 10.5 0C10.7125 0 10.8906 0.071875 11.0344 0.215625C11.1781 0.359375 11.25 0.5375 11.25 0.75V1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V6H1.5V13.5Z" fill="#1C1B1F"/>
                                    </svg>
                                </div>
                            </button>
                        </PopoverTrigger>
                        <PopoverContent className='w-auto p-0' align='start'>
                            <Calendar
                                mode='single'
                                selected={endDate}
                                onSelect={(date) => {
                                    setEndDate(date);
                                    onUpdatedField('endDate', date ? format(date, 'yyyy-MM-dd') : '');
                                }}
                                locale={ko}
                                modifiersStyles={{
                                    today: {
                                        backgroundColor: 'transparent',
                                    }
                                }}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </section>
            </div>

            {/* MARK: 상세 내용 */}
            {/* TODO: utils로 분리 가능해보임 */}
            <section id='app-content'>
                <label>상세 내용</label>
                <div className='border border-[#DDDDDD] rounded-[9px] overflow-hidden'>
                    { editor && (
                        <div className='flex gap-1 p-2 border-b border-[#DDDDDD]'>
                            <button 
                                onClick={() => editor.chain().focus().toggleBold().run()}
                                className={`px-3 py-1 rounded font-bold ${editor.isActive('bold') ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
                            >
                                B
                            </button>
                            <button 
                                onClick={() => editor.chain().focus().toggleItalic().run()}
                                className={`px-3 py-1 rounded italic ${editor.isActive('italic') ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
                            >
                                I
                            </button>
                            <button 
                                type="button"
                                onClick={() => editor.chain().focus().toggleBulletList().run()}
                                className={`px-3 py-1 rounded ${editor.isActive('bulletList') ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
                            >
                                •
                            </button>
                        </div>
                    )}
                    <EditorContent 
                        editor={editor}
                        placeholder='프로젝트의 상세 내용, 기술적 특징, 성과 등을 입력하세요'
                        className='p-3 h-[300px] overflow-y-auto prose prose-sm max-w-none [&_.ProseMirror:focus]:outline-none [&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6'
                    />
                </div>
            </section>
            

            {/* MARK: 이미지 업로드 */}
            {/* TODO: utils로 분리 가능해보임 */}
            <section id='app-upload'>
                <label>이미지 업로드</label>
                { imagePreviewUrl ? (
                    // MARK: 전체 컨테이너
                    <div className="flex items-center justify-between border rounded-[10px] border-[#DDDDDD] py-2 px-3">
                        {/* MARK: 이미지 + 파일명 */}
                        <div className="flex gap-3 items-center">
                            <div className="relative aspect-square w-[100px]">
                            <Image
                                src={imagePreviewUrl}
                                alt={formData.imageFile?.name}
                                fill
                                className="object-cover"
                            />
                            </div>

                            <div>
                                <p>{imageFile?.name}</p>
                                <p>{imageFile && (imageFile.size / 1024 / 1024).toFixed(1)}MB</p>
                            </div>
                        </div>

                        {/* MARK: 취소 버튼 */}
                        <button
                            onClick={() => {
                                setImageFile(null);
                                setImagePreviewUrl(null);
                                onUpdatedField('imageFile', null);
                                if (inputRef.current) inputRef.current.value = '';
                            }}
                            className="aspect-square w-[24px]"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 24 24">
                                <path fill="none" stroke="#979797" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 6L6 18M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                ) : (
                    <div id="edu-drop-zone" 
                        className={`relative flex flex-col items-center justify-center border border-dashed border-[#DDDDDD] rounded-[9px] py-6`}
                        onDragEnter={onDragEnter}
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDragDrop}
                    >   
                        {/* MARK: 오버레이 */}
                        <div className={`${isDragging ? 'absolute inset-0 bg-[#DDDDDD]/80':'hidden'}`}></div>
                        
                        <input 
                            ref={inputRef}
                            type="file"
                            accept=".jpg, .jpeg, .png"
                            onChange={onChange}
                            className="hidden"
                        />

                        {/* MARK: 아이콘 */}
                        <div className="w-[65.3px] h-[47.5px] mb-[5px]">
                            <svg xmlns="http://www.w3.org/2000/svg" className="object-cover" viewBox="0 0 66 48" fill="none">
                                <path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="#979797"/>
                            </svg>
                        </div>

                        <h1 className="drag-zone-title">이미지를 드래그하여 업로드하거나 클릭하여 선택하세요</h1>
                        <p className="drag-zone-des">JPG, PNG, GIF (최대 10MB)</p>

                        <Button status="create" onClick={openFileDialog}>파일 선택</Button>

                    </div>
                    
                ) }
            </section>
        </div>
    );
}