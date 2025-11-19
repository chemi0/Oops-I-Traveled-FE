export interface Profile {
    id?: number;
    userId?: number;
    name: string;
    surname: string;
    email: string;
    profileImagePath?: string;
    biography?: string;
    quote?: string;
}