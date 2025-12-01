'use client';

import { EquipementForm } from '../types';
import { useState, DragEvent, ChangeEvent, useRef } from 'react';
import Image from 'next/image';
import Button from '@/src/shared/ui/button';

interface Props {
	formData: EquipementForm;
	onUpdatedField: (field: keyof EquipementForm, value: any) => void;
	maxSizeMB?: number;
}

const ALLOWED_MIME = ['image/jpeg', 'image/png'];
const ALLOW_EXT = ['.jpg', '.jpeg', '.png'];

export function ImageUpload({ formData, onUpdatedField, maxSizeMB = 10 }: Props) {
	const [isDragging, setIsDragging] = useState(false);
	const [imageFile, setImageFile] = useState<File | null>(formData.file);
	const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(formData.fileUrl || null);
	const inputRef = useRef<HTMLInputElement>(null);

	// MARK: - 파일 검증
	function validateFile(file: File): string | null {
		const mimeOk = ALLOWED_MIME.includes(file.type);
		const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
		const extOk = ALLOW_EXT.includes(ext);
		const sizeOk = file.size <= maxSizeMB * 1024 * 1024;

		if (!mimeOk || !extOk) return 'JPG, JPEG, PNG 형식만 업로드할 수 있어요.';
		if (!sizeOk) return `파일은 최대 ${maxSizeMB}MB 까지만 가능합니다.`;
		return null;
	}

	// MARK: - 파일 업로드 핸들러
	function handleFile(files: FileList | null) {
		if (!files || files.length === 0) return;

		const file = files[0]; // 단일 파일만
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
		});

		// File 객체를 formData에 저장 (게시/임시저장 시 S3 업로드)
		onUpdatedField('file', file);
		onUpdatedField('fileUrl', nextUrl); // 미리보기용 blob URL
	}

	// MARK: - 드래그 이벤트
	function onDragEnter(e: DragEvent) {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(true);
	}

	function onDragOver(e: DragEvent) {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(true);
	}

	function onDragLeave(e: DragEvent) {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);
	}

	function onDragDrop(e: DragEvent) {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);

		const files = e.dataTransfer?.files;
		handleFile(files);
	}

	// MARK: - input onChange
	function onChange(e: ChangeEvent<HTMLInputElement>) {
		const files = e.target.files;
		handleFile(files);
	}

	// MARK: - 파일 제거
	function removeFile() {
		setImageFile(null);
		setImagePreviewUrl(null);
		onUpdatedField('file', null);
		onUpdatedField('fileUrl', '');
		if (inputRef.current) inputRef.current.value = '';
	}

	return (
		<div className="form-section">
			<h1>장비 이미지</h1>

			<section id="equip-image">
				<label>이미지 업로드*</label>
				{/* MARK: 드롭존 (항상 표시) */}
				<div
					id="equip-drop-zone"
					className={`relative flex flex-col items-center justify-center border border-dashed border-[#DDDDDD] rounded-[11.25px] py-6`}
					onDragEnter={onDragEnter}
					onDragOver={onDragOver}
					onDragLeave={onDragLeave}
					onDrop={onDragDrop}
				>
					{/* MARK: 오버레이 */}
					<div className={`${isDragging ? 'absolute inset-0 bg-[#DDDDDD]/80' : 'hidden'}`} />

					<input ref={inputRef} type="file" accept=".jpg, .jpeg, .png" onChange={onChange} className="hidden" />

					{/* MARK: 아이콘 */}
					<div className="w-[81.625px] h-[59.375px] mb-[6.25px]">
						<svg xmlns="http://www.w3.org/2000/svg" className="object-cover" viewBox="0 0 66 48" fill="none">
							<path d="M16.3352 47.5205C11.8306 47.5205 7.98196 45.9612 4.78918 42.8427C1.59639 39.7242 0 35.9126 0 31.4081C0 27.547 1.16326 24.1068 3.48979 21.0872C5.81631 18.0677 8.86059 16.1372 12.6226 15.2957C13.8601 10.7416 16.3352 7.05383 20.0477 4.2323C23.7603 1.41077 27.9678 0 32.6703 0C38.4619 0 43.3748 2.01715 47.4091 6.05144C51.4434 10.0857 53.4606 14.9987 53.4606 20.7902C56.8761 21.1862 59.71 22.6589 61.9623 25.2081C64.2146 27.7574 65.3407 30.7398 65.3407 34.1554C65.3407 37.8679 64.0413 41.0236 61.4425 43.6223C58.8438 46.2211 55.6881 47.5205 51.9756 47.5205H35.6404V26.2848L38.3134 28.8836C38.8579 29.4281 39.5385 29.7003 40.3553 29.7003C41.1721 29.7003 41.8774 29.4033 42.4715 28.8093C43.016 28.2648 43.2882 27.5718 43.2882 26.7303C43.2882 25.8888 43.016 25.1958 42.4715 24.6513L34.7494 16.9292C34.1554 16.3352 33.4624 16.0382 32.6703 16.0382C31.8783 16.0382 31.1853 16.3352 30.5913 16.9292L22.8692 24.6513C22.3247 25.1958 22.0401 25.8764 22.0154 26.6932C21.9906 27.5099 22.2752 28.2153 22.8692 28.8093C23.4137 29.3538 24.0944 29.6384 24.9111 29.6632C25.7279 29.6879 26.4333 29.4281 27.0273 28.8836L29.7003 26.2848V47.5205H16.3352Z" fill="#979797"/>
						</svg>
					</div>

					<p className="text-[17.5px] text-[#737373] mb-1">이미지를 드래그하거나 클릭하여 업로드하세요</p>
					<p className="text-[15px] text-[#AAAAAA]">JPG, PNG 형식 / 최대 {maxSizeMB}MB</p>

					<Button status="create" onClick={() => inputRef.current?.click()} className="mt-4 px-4 py-2 bg-[#F5F5F5] rounded-[6.25px] text-[17.5px] text-[#737373] hover:bg-[#EEEEEE]">
						파일 선택
					</Button>
				</div>

				{/* MARK: 이미지 미리보기 (업로드 후 하단에 표시) */}
				{formData.fileUrl && (
					<div className="mt-4 flex items-center justify-between border rounded-[12.5px] border-[#DDDDDD] py-2 px-3">
						{/* MARK: 이미지 + 파일명 */}
						<div className="flex gap-3 items-center">
							<div className="relative aspect-square w-[125px]">
								<Image src={imagePreviewUrl || formData.fileUrl} alt={imageFile?.name || '장비 이미지'} fill className="object-cover rounded-[6.25px]" />
							</div>

							<div>
								<p className="text-[17.5px] font-medium">{imageFile?.name || '업로드된 이미지'}</p>
								{imageFile && <p className="text-[15px] text-[#737373]">{(imageFile.size / 1024 / 1024).toFixed(1)}MB</p>}
							</div>
						</div>

						{/* MARK: 삭제 버튼 */}
						<button type="button" onClick={removeFile} className="aspect-square w-[30px]">
							<svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 24 24">
								<path fill="none" stroke="#979797" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 6L6 18M6 6l12 12" />
							</svg>
						</button>
					</div>
				)}
			</section>
		</div>
	);
}