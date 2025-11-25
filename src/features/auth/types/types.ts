export interface Login {
    id: string;
    password: string;
}

export const initialLoginState: Login  = {
    id: '',
    password: ''
}