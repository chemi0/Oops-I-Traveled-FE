import { Vote, VoteType } from './vote.model';
import { BlogComment } from './comment.model';
import { SafeHtml } from '@angular/platform-browser';
export { Vote, VoteType };

export interface CollaboratorDto {
  userId: number;
  username?: string;
}

export interface Blog {
    id: number;
    userId: number;
    title: string;
    description: string;
    htmlDescription?: SafeHtml;
    creationDate: Date;
    images: string[];
    videos: string[];
    status: BlogStatus;
    lastModifiedDate?: Date;
    
    comments?: BlogComment[];

    votes?: Vote[];
    voteScore?: number;
    currentUserVote?: VoteType | null;
    
    collaborators?: CollaboratorDto[];
    canManageCollaborators?: boolean; // owner-only
}

export enum BlogStatus {
    Draft = 0,
    Published = 1,
    Archived = 2,
    Closed = 3,
    Active = 4,
    Famous = 5
}