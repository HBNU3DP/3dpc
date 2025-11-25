import { Equipment } from "@/types"

// TITLE: 장비 등록 폼 dto 정의

export interface EquipementForm {
    // MARK: 기본 정보
    name: string
    model: string
    manufacturer: string
    category : Equipment["category"] | null
    description?: string

    // MARK: 주요 사양
    specifications: {
        technology: string // 기술 방식
        material: string // 활용 소재
        size: string // 제작 크기
        layerThickness: string // 적층 두께

    }

    // MARK: 장비 이미지
    file: File | null
    fileUrl: string

    // MARK: 추가 정보
    purchaseYear: string // 입력받을 때는 문자열
    status: Equipment["status"] | null
    managerName: string
    managerPhone: string
    notes?: string // 비고

}

// MARK: - 초기화
export const initialEquipmentForm: EquipementForm = {
    // MARK: 기본 정보
    name: '',
    model: '',
    manufacturer: '',
    category: null,
    description: '',

    // MARK: 주요 사양
    specifications: {
        technology: '',
        material: '',
        size: '',
        layerThickness: '',
    },

    // MARK: 장비 이미지
    file: null,
    fileUrl: '',

    // MARK: 추가 정보
    purchaseYear: '',
    status: null,
    managerName: '',
    managerPhone: '',
    notes: '',
}

// MARK: - API 필드명으로 변환
export function toApiPayload(form: EquipementForm) {
    return {
        type: 'equipment' as const,
        name: form.name.trim(),
        model: form.model.trim(),
        manufacturer: form.manufacturer.trim(),
        category: form.category!,
        description: form.description?.trim(),
        specifications: {
            technology: form.specifications.technology.trim(),
            material: form.specifications.material.trim(),
            size: form.specifications.size.trim(),
            layerThickness: form.specifications.layerThickness.trim(),
        },
        purchaseYear: parseInt(form.purchaseYear) || new Date().getFullYear(),
        status: form.status!,
        managerName: form.managerName.trim(),
        managerPhone: form.managerPhone.trim(),
        notes: form.notes?.trim(),
        imageUrl: form.fileUrl.trim(),
    };
}

// MARK: - 역변환 (수정 시 사용)
export function fromApiPayload(equipment: Equipment): EquipementForm {
    return {
        name: equipment.name,
        model: equipment.model,
        manufacturer: equipment.manufacturer,
        category: equipment.category,
        description: equipment.description,
        specifications: {
            technology: equipment.specifications.technology,
            material: equipment.specifications.material,
            size: equipment.specifications.size,
            layerThickness: equipment.specifications.layerThickness,
        },
        file: null,
        fileUrl: equipment.imageUrl,
        purchaseYear: equipment.purchaseYear.toString(),
        status: equipment.status,
        managerName: equipment.managerName,
        managerPhone: equipment.managerPhone,
        notes: equipment.notes,
    };
}

// MARK: - 폼 검증
export function validateEquipmentForm(form: EquipementForm): string[] {
    const errors: string[] = [];

    if (!form.name.trim()) errors.push('장비명을 입력해주세요');
    if (!form.model.trim()) errors.push('모델명을 입력해주세요');
    if (!form.manufacturer.trim()) errors.push('제조사를 입력해주세요');
    if (!form.category) errors.push('카테고리를 선택해주세요');
    if (!form.status) errors.push('상태를 선택해주세요');
    if (!form.purchaseYear.trim()) errors.push('구매 연도를 입력해주세요');
    if (!form.managerName.trim()) errors.push('담당자명을 입력해주세요');
    if (!form.managerPhone.trim()) {
        errors.push('담당자 연락처를 입력해주세요');
    } else {
        // 전화번호 포맷 검증: 010-0000-0000, 02-0000-0000, 031-000-0000 등
        const phoneRegex = /^0\d{1,2}-\d{3,4}-\d{4}$/;
        if (!phoneRegex.test(form.managerPhone.trim())) {
            errors.push('담당자 연락처 형식이 올바르지 않습니다 (예: 010-1234-5678)');
        }
    }

    // 사양 정보 검증
    if (!form.specifications.technology.trim()) errors.push('기술 방식을 입력해주세요');
    if (!form.specifications.material.trim()) errors.push('활용 소재를 입력해주세요');
    if (!form.specifications.size.trim()) errors.push('제작 크기를 입력해주세요');
    if (!form.specifications.layerThickness.trim()) errors.push('적층 두께를 입력해주세요');

    return errors;
}