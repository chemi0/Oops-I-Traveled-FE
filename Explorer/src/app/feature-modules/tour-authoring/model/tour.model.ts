import { Keypoint } from "./keypoint.model";
import { Equipment } from "./equipment.model";
import { TransportTime } from "./transport-time.model";

export interface Tour {
    id: number;
    creatorId: number;
    title: string;
    description: string;
    difficulty: number;
    tags: string[];
    status: TourStatus;
    price: number;
    keypoints: Keypoint[];
    equipment: Equipment[];
    transportTimes: TransportTime[];
}

export enum TourStatus {
    Draft = 0,
    Published = 1,
    Archived = 2,
}