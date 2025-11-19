export interface User {
    id: number;
    username: string;
    password?: string;
    email: string;
    name: string;
    surname: string;
    role: string;
    isActive: boolean;
}