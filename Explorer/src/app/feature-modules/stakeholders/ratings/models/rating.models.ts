export interface RatingDto {
  id: number;
  userId: number;
  score: number;
  comment?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface RatingCreateDto { score: number; comment?: string; }
export interface RatingUpdateDto { score: number; comment?: string; }

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  size: number;
}
