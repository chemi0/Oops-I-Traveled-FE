export interface Problem {
    id?: number;
    tourId: number;
    tourName?: string;
    creatorId?: number;
    creatorName?: string;
    priority: number;
    description: string;
    creationTime?: Date;
    category: ProblemCategory;
    status?: ProblemStatus;
    messages?: ProblemMessage[];
    deadline?: Date;
    authorId?: number;
    isClosed?: boolean;
    touristComment?: string;
    resolvedAt?: Date;
    adminDeadline?: Date;
}

export interface ProblemMessage {
    id?: number;
    problemId: number;
    authorId: number;
    authorName?: string;
    content: string;
    createdAt: Date;
}

export enum ProblemCategory {
    Safety = 0,
    Maintenance = 1,
    Other = 2
}

export enum ProblemStatus {
    Open = 0,
    ResolvedByTourist = 1,
    Unresolved = 2
}
