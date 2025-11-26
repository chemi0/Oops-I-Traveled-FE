export interface Blog {
    id: number;
    userId: number;
    title: string;
    description: string;
    creationDate: Date;
    images: string[];
}