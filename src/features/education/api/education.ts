import { EducationFormState } from '../types';


// MARK: - 파일 업로드'만'
export async function uploadEducationImage(file: File) {
    const token = localStorage.getItem('token');
    const fd = new FormData(); fd.append('file', file);
    const res = await fetch('/api/upload', 
        {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: fd,
        })
    const json = await res.json();
    
    if (!json.ok) throw new Error(json?.error ?? '업로드 실패');
    return json.file.url as string;
    
}


// MARK: - 교육 등록('전체')
export async function createEducation(payload: EducationFormState) {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/education', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json?.error ?? '등록 실패');

    return { status : 'success'};
};