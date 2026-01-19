// TODO: actually define the Review model based on API response
export interface Review {
  id: number;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string; // or Date, depending on your API
}
