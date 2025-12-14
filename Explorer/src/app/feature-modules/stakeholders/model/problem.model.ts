export interface Problem {
    id?: number;
    tourId: number;
    creatorId?: number;
    priority: number;
    description: string;
    creationTime?: Date;
    category: ProblemCategory;
}

export enum ProblemCategory {
    Safety = 0,
    Maintenance = 1,
    Other = 2
}
