export interface Blog {
    id: number;
    userId: number;
    title: string;
    description: string;
    creationDate: Date;
    images: string[];
    status: BlogStatus;
    lastModifiedDate?: Date;
    
    comments?: BlogComment[];
}

export enum BlogStatus {
    Draft = 0,
    Published = 1,
    Archived = 2
}

export interface BlogComment {
  id: number;
  authorId: number;
  authorName: string;
  text: string;
  createdAt: Date;
}