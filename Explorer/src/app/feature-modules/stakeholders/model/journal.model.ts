export interface Journal {
  id: number;
  title: string;
  location: string;
  status: string;
  createdAt: string;
  userId: number;
  content?: string;
}
