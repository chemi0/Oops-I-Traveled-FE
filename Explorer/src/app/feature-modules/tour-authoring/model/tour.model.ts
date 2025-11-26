export interface Tour {
    id: number;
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
    Published="Published",
    Archived="Archived",
}