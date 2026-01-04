export interface TourExecution {
    id: number;
    touristId: number;
    tourId: number;
    tourName?: string;  // Added optional tour name field
    status: TourExecutionStatus;
    startTime: Date;
    endTime?: Date;
    lastActivity: Date;
    percentageCompleted: number;
}

export enum TourExecutionStatus {
    InProgress = 0,
    Completed = 1,
    Abandoned = 2
}

export interface StartTour {
    tourId: number;
    initialLatitude: number;
    initialLongitude: number;
}

export interface Position {
    latitude: number;
    longitude: number;
}

export interface KeyPoint {
    id: number;
    tourId: number;
    name: string;
    description: string;
    latitude: number;
    longitude: number;
    order: number;
    imageUrl?: string;
    secret?: string;
}

export interface KeyPointCompletion {
    keyPointId: number;
    completionTime: Date;
}

export interface TourProgress {
    tourExecutionId: number;
    currentKeyPoint?: KeyPoint;
    nextKeyPoint?: KeyPoint;
    completedKeyPoints: KeyPoint[];
    completionPercentage: number;
    distanceToNextPoint?: number;
}
