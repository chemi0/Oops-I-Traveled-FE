export interface ProblemReport {
    id?: number;
    tourId: number;
    creatorId: number;
    priority: number;
    description: string;
    creationTime: Date;
    category: ProblemCategory;
}

export enum ProblemCategory {
    Safety = 'Safety',
    Maintenance = 'Maintenance',
    Other = 'Other'
}
