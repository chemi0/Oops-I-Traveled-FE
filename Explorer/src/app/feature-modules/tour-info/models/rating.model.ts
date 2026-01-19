export interface Rating {
  id: number;
  userId: number;
  tourExecutionId: number;
  stars: number;
  comment: string;
  completedPercentage: number;
  thumbsUpCount: number;
  createdAt: string; // string because backend sends ISO date
}
