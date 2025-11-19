export interface Tour {
    cretorId: number;
    title: string;
    description: string;
    difficulty: number;
    tags: string[];
    status: TourStatus;
    price: number;
}

export enum TourStatus {
    Draft="Draft",
    Active="Active",
    Archived="Archived",
}