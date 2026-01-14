export interface Bundle {
    id?: number;
    authorId?: number;
    name: string;
    price: number;
    status?: BundleStatus;
    tourIds: number[];
}

export enum BundleStatus {
    Draft = 'Draft',
    Published = 'Published',
    Archived = 'Archived'
}

export interface BundleCreation {
    name: string;
    price: number;
    tourIds: number[];
}
