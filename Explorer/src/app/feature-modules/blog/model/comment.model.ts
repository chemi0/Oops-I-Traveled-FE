export interface BlogComment {
  id: number;
  userId: number;
  authorName: string;
  content: string;
  creationDate: Date;
  lastModifiedDate?: Date;
}