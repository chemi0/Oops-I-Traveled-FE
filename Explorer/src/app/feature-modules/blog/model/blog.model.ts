export interface Blog {
    id: number;
    userId: number;
    title: string;
    description: string;
    creationDate: Date;
    images: string[];
    status: BlogStatus;
    lastModifiedDate?: Date;
}

export enum BlogStatus {
    Draft = 0,
    Published = 1,
    Archived = 2
}