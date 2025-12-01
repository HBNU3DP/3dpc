
'use client';

import { InputField } from '@/shared/ui/input';
import { NoticeFormState } from '../types';
import { Dropdown } from '@/shared/ui/dropdown';
import { useState, DragEvent, ChangeEvent, useRef } from "react";
import  Button  from '@/shared/ui/button'; 
import { Popover } from '@/shared/ui/popover';
import { PopoverContent, PopoverTrigger } from '@radix-ui/react-popover';
import { format } from "date-fns";
import { Calendar } from '@/shared/ui/calendar';
import { ko } from 'date-fns/locale';
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

const categoryOptions = [
    { value: '전체', label: '전체'},
    { value: '연구활동', label: '연구활동'},
    { value: '교육', label: '교육'},
    { value: '산학협력', label: '산학협력'},
    { value: '학술발표', label: '학술발표'},
    { value: '장비도입', label: '장비도입'},
    { value: '인력양성', label: '인력양성'}
]

const publicOptions = [
    { value: 'open', label: '공개' },
    { value: 'close', label: '비공개' },
]

const ALLOW_EXT = ['.pdf','.doc', '.docx', '.ppt', '.pptx', '.hwp', '.hwpx']

interface Props {
    formData: NoticeFormState;
    onUpdatedField: (filed: keyof NoticeFormState, value: any) => void;
    maxSizeMB?: number;
}

export function NoticeForm({ formData, onUpdatedField, maxSizeMB = 50}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState<boolean>(false); // 드래그 상태
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]); // 업로드된 파일 목록

    const [starDateOpen, setStartDateOpen] = useState<boolean>(false);
    const [endDateOpen, setEndDateOpen] = useState<boolean>(false);

    // MARK: - TipTap 에디터
    const editor = useEditor({
        extensions: [
            StarterKit,
        ],
        content: formData.content,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onUpdatedField('content', editor.getHTML());
        },
    })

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

    // MARK: - 파일 업로드
    function handleFile(files: FileList | null) {
        if (!files || files.length === 0) return;

        // 여러 파일 처리
        const newFiles: File[] = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const err = validateFile(file);
            if (err) {
                alert(`${file.name}: ${err}`);
                continue;
            }
            newFiles.push(file);
        }

        // 기존 파일 목록에 새 파일 추가
        const updatedFiles = [...uploadedFiles, ...newFiles];
        setUploadedFiles(updatedFiles);

        // formData에 파일 배열 저장
        onUpdatedField('file', updatedFiles);
    }

    // MARK: 파일 제거 함수
    function removeFile(index: number) {
        const updatedFiles = uploadedFiles.filter((_, i) => i !== index);
        setUploadedFiles(updatedFiles);
        onUpdatedField('file', updatedFiles);
    }

    // MARK: - 파일 검증
    function validateFile(file: File): string | null {
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
        const extOk = ALLOW_EXT.includes(ext);
        const sizeOk = file.size <= maxSizeMB * 1024 * 1024;

        // 확장자 검증을 우선으로 (HWP 같은 파일은 MIME 타입이 정확하지 않을 수 있음)
        if (!extOk) return "PDF, DOC, DOCX, PPT, PPTX, HWP, HWPX 형식만 업로드할 수 있어요.";
        if (!sizeOk) return `파일은 최대 ${maxSizeMB}MB 까지만 가능합니다.`;
        return null;
    }


    return (
        <>
            <header>
                <p className="section-title-en mt-[31.25px]">NOTICE</p>
                <h1 className="section-title-ko">공지사항 작성</h1>
                <p className="section-description">사업단의 공지사항을 작성할 수 있습니다</p>
            </header>

            <main className="form-section">
                <h1>공지사항 정보 입력</h1>
                <div className='flex gap-[31.25px]'>
                    <section id='category' className='flex-1'>
                        <label>카테고리</label>
                        <Dropdown
                            options={categoryOptions}
                            value={formData.category}
                            onChange={(value) => onUpdatedField('category', value)}
                        />
                    </section>
                    <section className='flex-1'>
                        <label>공개 설정</label>
                        <Dropdown
                            options={publicOptions}
                            defaultValue='open'
                            value={formData.publishStatus === 'published' ? 'open' : 'close'}
                            onChange={(value) => onUpdatedField('publishStatus', value === 'open' ? 'published' : 'private')}
                        />
                    </section>
                </div>

                <section id='title'>
                    <label>제목</label>
                    <InputField
                        placeholder='공지사항 제목을 입력하세요'
                        value={formData.title}
                        onChange={(e)=> onUpdatedField('title', e.target.value)}
                    />
                </section>

                <section id='checkbox'></section>

                <section id="notice-file-upload" className="flex flex-col">
                    <label className="form-label">파일 첨부</label>
                        <div id="drop-zone" 
                            className={`relative flex flex-col items-center justify-center border border-dashed border-[#DDDDDD] rounded-[11.25px] py-6`}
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
                                multiple
                                accept=".pdf, .doc, .docx, .ppt, .pptx, .hwp, .hwpx"
                                onChange={onChange}
                                className="hidden"
                            />

                            {/* MARK: 아이콘 */}
                            <div className="w-[81.625px] h-[59.375px] mb-[6.25px]">
                                <svg xmlns="http://www.w3.org/2000/svg" className="object-cover" viewBox="0 0 66 48" fill="none">
                                    <path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="#979797"/>
                                </svg>
                            </div>

                            <h1 className="drag-zone-title">파일을 드래그하여 업로드하거나 클릭하여 선택하세요</h1>
                            <p className="drag-zone-des">PDF, DOC, DOCX, PPT, PPTX (최대 50MB)</p>

                            <Button status="create" onClick={openFileDialog}>파일 선택</Button>

                        </div>

                        {/* MARK: 업로드된 파일 목록 */}
                        {uploadedFiles.length > 0 && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-[11.25px]">
                                <h3 className="font-semibold mb-3">업로드된 파일 ({uploadedFiles.length})</h3>
                                <ul className="space-y-2">
                                    {uploadedFiles.map((file, index) => (
                                        <li key={index} className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">{file.name}</p>
                                                <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                className="ml-2 px-3 py-1 aspect-square w-[40px] hover:bg-[#7D7D7D]/10 rounded rounded-[123.75px] transition-colors"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 12 12" fill="none">
                                                    <path d="M0.75 11.236L5.993 5.993L11.236 11.236M11.236 0.75L5.992 5.993L0.75 0.75" stroke="#979797" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                                </svg>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                </section>
                

                
                <section id='notice-content'>
                    <label>상세 내용</label>
                    <div className='border border-[#DDDDDD] rounded-[11.25px] overflow-hidden '>
                        {/* 툴바 */}
                        {editor && (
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
                        {/* 에디터 */}
                        <EditorContent 
                            editor={editor} 
                            className='p-3 h-[375px] overflow-y-auto prose prose-sm max-w-none [&_.ProseMirror:focus]:outline-none [&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6'
                        />
                    </div>
                </section>
                
                {/* MARK: - 게시 시작 및 종료 날짜 설정 */}
                <section id='notice-date' className='flex gap-[31.25px]'>
                    
                    {/* MARK: - 게시 시작 */}
                    <div id='notice-star-date' className='flex-1'>
                        <label>게시 시작일</label>
                        <Popover
                            open={starDateOpen}
                            onOpenChange={setStartDateOpen}
                        >
                        <PopoverTrigger asChild>
                            <button className="relative input-filed flex justify-between items-center">
                                <span>
                                    { formData.startDate ? format(formData.startDate,'yyyy-MM-dd') : '연도 - 월 - 일'}
                                </span>
                                
                                <div className="relative aspect-[13.5/15] w-[16.875px]">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                        <path d="M1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H2.25V0.75C2.25 0.5375 2.32188 0.359375 2.46563 0.215625C2.60938 0.071875 2.7875 0 3 0C3.2125 0 3.39062 0.071875 3.53438 0.215625C3.67813 0.359375 3.75 0.5375 3.75 0.75V1.5H9.75V0.75C9.75 0.5375 9.82188 0.359375 9.96563 0.215625C10.1094 0.071875 10.2875 0 10.5 0C10.7125 0 10.8906 0.071875 11.0344 0.215625C11.1781 0.359375 11.25 0.5375 11.25 0.75V1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V6H1.5V13.5Z" fill="#1C1B1F"/>
                                    </svg>
                                </div>
                            </button>
                        </PopoverTrigger>

                        <PopoverContent>
                            <Calendar
                                mode='single'
                                selected={formData.startDate ? new Date(formData.startDate) : undefined}
                                onSelect={(date) => {
                                    onUpdatedField('startDate', date ? format(date, 'yyyy-MM-dd') : '');
                                }}
                                locale={ko}
                                modifiersStyles={{
                                    today: {
                                        backgroundColor: 'transparent',
                                    }
                                }}
                                />
                        </PopoverContent>
                        </Popover>
                    </div>

                    {/* MARK: - 게시 종료 */}
                    <div id='notice-end-date' className='flex-1'>
                        <label>게시 종료일</label>
                        <Popover
                            open={endDateOpen}
                            onOpenChange={setEndDateOpen}
                        >
                        <PopoverTrigger asChild>
                            <button className="relative input-filed flex justify-between items-center">
                                <span>
                                    { formData.endDate ? format(formData.endDate,'yyyy-MM-dd') : '연도 - 월 - 일'}
                                </span>
                                
                                <div className="relative aspect-[13.5/15] w-[16.875px]">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
                                        <path d="M1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H2.25V0.75C2.25 0.5375 2.32188 0.359375 2.46563 0.215625C2.60938 0.071875 2.7875 0 3 0C3.2125 0 3.39062 0.071875 3.53438 0.215625C3.67813 0.359375 3.75 0.5375 3.75 0.75V1.5H9.75V0.75C9.75 0.5375 9.82188 0.359375 9.96563 0.215625C10.1094 0.071875 10.2875 0 10.5 0C10.7125 0 10.8906 0.071875 11.0344 0.215625C11.1781 0.359375 11.25 0.5375 11.25 0.75V1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V6H1.5V13.5Z" fill="#1C1B1F"/>
                                    </svg>
                                </div>
                            </button>
                        </PopoverTrigger>

                        <PopoverContent>
                            <Calendar
                                mode='single'
                                selected={formData.endDate ? new Date(formData.endDate) : undefined}
                                onSelect={(date) => {
                                    onUpdatedField('endDate', date ? format(date, 'yyyy-MM-dd') : '');
                                }}
                                locale={ko}
                                modifiersStyles={{
                                    today: {
                                        backgroundColor: 'transparent',
                                    }
                                }}
                                />
                        </PopoverContent>
                        </Popover>
                    </div>
                </section>
            </main>
        </>
    );
}
