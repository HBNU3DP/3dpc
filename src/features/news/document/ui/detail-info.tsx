'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { DocumentFormState } from '../types';
import { InputField } from '@/shared/ui/input';
import Button from '@/shared/ui/button';

interface Props {
    formData: DocumentFormState;
    onUpdatedField: (field: keyof DocumentFormState, value: any) => void;
    maxSizeMB?: number;
}

const MAX_SUMMARY_LENGTH = 300; // 요약 최대 글자수
const ALLOW_EXT = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.hwp', '.hwpx']; // 허용 확장자

export function DetailInfo({ formData, onUpdatedField, maxSizeMB = 50 }: Props) {
    const summaryLength = formData.summary.length; // 현재 글자수
    const isOverLimit = summaryLength > MAX_SUMMARY_LENGTH; // 제한 초과 여부

    const inputRef = useRef<HTMLInputElement>(null); // 파일 input ref
    const [isDragging, setIsDragging] = useState<boolean>(false); // 드래그 상태
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]); // 업로드된 파일 목록

    // MARK: - 영역 진입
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
        e.target.value = ''; // 같은 파일 재선택 가능하도록
    }

    // MARK: - 파일 업로드
    function handleFile(files: FileList | null) {
        if (!files || files.length === 0) return;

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
        onUpdatedField('attachmentFiles', updatedFiles);
    }

    // MARK: - 파일 제거
    function removeFile(index: number) {
        const updatedFiles = uploadedFiles.filter((_, i) => i !== index);
        setUploadedFiles(updatedFiles);
        onUpdatedField('attachmentFiles', updatedFiles);
    }

    // MARK: - 파일 검증
    function validateFile(file: File): string | null {
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
        const extOk = ALLOW_EXT.includes(ext);
        const sizeOk = file.size <= maxSizeMB * 1024 * 1024;

        if (!extOk) return 'PDF, DOC, DOCX, PPT, PPTX, HWP, HWPX 형식만 업로드할 수 있어요.';
        if (!sizeOk) return `파일은 최대 ${maxSizeMB}MB 까지만 가능합니다.`;
        return null;
    }
    return (
        <>
            <div className="form-section">
                <h1>상세 정보</h1>

                {/* MARK: - 요약 */}
                <section id="doc-summary" className='flex-1'>
                    <label>요약 *</label>
                    <textarea
                        className='w-full aspect-[1061/94] min-h-[94px] input-filed resize-none'
                        placeholder='연구의 목적, 방법, 주요 결과를 간략히 요약해주세요 (300자 이내)'
                        value={formData.summary}
                        onChange={(e) => {
                            const value = e.target.value;
                            if (value.length <= MAX_SUMMARY_LENGTH) {
                                onUpdatedField('summary', value);
                            }
                        }}
                        maxLength={MAX_SUMMARY_LENGTH}
                    />

                    {/* MARK: 글자 수 트래킹 */}
                    <div className='flex justify-end items-center mt-1'>
                        <p className={`text-[14px] ${isOverLimit ? 'text-red-500' : 'text-[#737373]'}`}>
                            {summaryLength} / {MAX_SUMMARY_LENGTH}자
                        </p>
                    </div>
                </section>

                {/* MARK: - 상세 내용 */}
                <section id="doc-detail-contents" className='flex-1'>
                    <label>상세 내용</label>
                    <textarea
                        className='w-full aspect-[1061/200] min-h-[200px] input-filed resize-none'
                        placeholder='연구의 배경, 방법론, 결과, 결론 등 상세히 기술해주세요'
                        value={formData.contents}
                        onChange={(e)=>onUpdatedField('contents', e.target.value)}
                    />
                </section>

                {/* MARK: - DOI, ISSN 정보 등 (논문) / 등록번호 (특허) */}
                {formData.materialType === '특허' ? (
                    // 특허: 등록번호 필드
                    <section id="doc-info-meta" className='flex flex-1'>
                        <div className='flex-1'>
                            <label>등록번호</label>
                            <InputField
                                value={formData.registrationNumber || ''}
                                placeholder='예 : 10-1234567'
                                onChange={(e) => onUpdatedField('registrationNumber', e.target.value)}
                            />
                        </div>
                    </section>
                ) : (
                    // 논문: DOI, ISSN, 페이지수 필드
                    <section id="doc-info-meta" className='flex flex-1 gap-[25px]'>
                        <div className='flex-1'>
                            <label>DOI 번호</label>
                            <InputField
                                value={formData.doi}
                                placeholder='예 : 10.1000/xyz123'
                                onChange={(e) => onUpdatedField('doi', e.target.value)}
                            />
                        </div>
                        <div className='flex-1'>
                            <label>ISSN / ISBN</label>
                            <InputField
                                value={formData.issn}
                                placeholder='예 : 1234-5678'
                                onChange={(e) => onUpdatedField('issn', e.target.value)}
                            />
                        </div>
                        <div className='flex-1'>
                            <label>페이지 수</label>
                            <InputField
                                value={formData.pageCount}
                                placeholder='예 : 15'
                                onChange={(e) => onUpdatedField('pageCount', e.target.value)}
                            />
                        </div>
                    </section>
                )}

                {/* MARK: - 파일 첨부 */}
                <section id="doc-file" className="flex flex-col">
                    <label>파일 첨부</label>
                    <div
                        id="drop-zone"
                        className={`relative flex flex-col items-center justify-center border border-dashed border-[#DDDDDD] rounded-[9px] py-6`}
                        onDragEnter={onDragEnter}
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDragDrop}
                    >
                        {/* MARK: 오버레이 */}
                        <div className={`${isDragging ? 'absolute inset-0 bg-[#DDDDDD]/80' : 'hidden'}`}></div>

                        <input
                            ref={inputRef}
                            type="file"
                            multiple
                            accept=".pdf, .doc, .docx, .ppt, .pptx, .hwp, .hwpx"
                            onChange={onChange}
                            className="hidden"
                        />

                        {/* MARK: 아이콘 */}
                        <div className="w-[65.3px] h-[47.5px] mb-[5px]">
                            <svg xmlns="http://www.w3.org/2000/svg" className="object-cover" viewBox="0 0 66 48" fill="none">
                                <path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="#979797"/>
                            </svg>
                        </div>

                        <h1 className="drag-zone-title">파일을 드래그하여 업로드하거나 클릭하여 선택하세요</h1>
                        <p className="drag-zone-des">PDF, DOC, DOCX, PPT, PPTX, HWP, HWPX (최대 50MB)</p>

                        <Button status="create" onClick={openFileDialog}>파일 선택</Button>
                    </div>

                    {/* MARK: 업로드된 파일 목록 */}
                    {uploadedFiles.length > 0 && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-[9px]">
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
                                            className="ml-2 px-3 py-1 aspect-square w-[32px] hover:bg-[#7D7D7D]/10 rounded rounded-[99px] transition-colors"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className='w-full h-full' viewBox="0 0 12 12" fill="none">
                                                <path d="M0.75 11.236L5.993 5.993L11.236 11.236M11.236 0.75L5.992 5.993L0.75 0.75" stroke="#979797" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>

            </div>
        </>
    );
}