export interface Rating {
  id: number;
  userId: number;
  username?: string;
  tourExecutionId: number;
  stars: number;
  comment: string;
  completedPercentage: number;
  thumbsUpCount: number;
  isThumbedUpByCurrentUser: boolean;
  isLocalGuide: boolean;
  createdAt: string; // string because backend sends ISO date
}
