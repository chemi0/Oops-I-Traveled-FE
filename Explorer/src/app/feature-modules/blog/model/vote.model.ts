import { NumberValueAccessor } from "@angular/forms";

export interface Vote {
    id: number;
    blogId: number;
    userId: number;
    voteType: VoteType;
    creationTime: Date;
}

export enum VoteType {
    Upvote = 'Upvote',
    Downvote = 'Downvote'
}

export interface VoteRequest {
    voteType: VoteType;
}