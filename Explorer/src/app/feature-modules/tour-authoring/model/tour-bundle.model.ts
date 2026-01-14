import { Tour } from './tour.model';

export interface TourBundle {
  id: number;
  creatorId: number;
  name: string;
  price: number;
  status: 'Draft' | 'Published' | 'Archived';
  tours: Tour[];
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  archivedAt?: string;
}