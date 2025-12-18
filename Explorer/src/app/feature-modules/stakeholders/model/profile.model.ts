export interface Profile {
    id?: number;
    userId?: number;
    name: string;
    surname: string;
    email: string;
    profileImageUrl?: string;
    biography?: string;
    quote?: string;
}