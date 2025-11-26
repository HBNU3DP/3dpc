// TITLE: 인증 관련 타입 정의

// MARK: - 로그인
export interface Login {
    id: string;
    password: string;
}

export const initialLoginState: Login  = {
    id: '',
    password: ''
}

// MARK: - 회원가입
export interface Register {
    id: string;
    password: string;
    passwordConfirm: string;
    name: string;
    email: string;
}

export const initialRegisterState: Register = {
    id: '',
    password: '',
    passwordConfirm: '',
    name: '',
    email: ''
}