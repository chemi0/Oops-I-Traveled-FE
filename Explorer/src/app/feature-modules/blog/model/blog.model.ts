import { Vote, VoteType } from './vote.model';
export { Vote, VoteType };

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

    votes?: Vote[];
    voteScore?: number;
    currentUserVote?: VoteType | null;

}

export enum BlogStatus {
    Draft = 0,
    Published = 1,
    Archived = 2,
    Closed = 3,
    Active = 4,
    Famous = 5
}

export interface BlogComment {
  id: number;
  authorId: number;
  authorName: string;
  text: string;
  createdAt: Date;
}