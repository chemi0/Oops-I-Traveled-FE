import { Keypoint } from "./keypoint.model";
import { Equipment } from "./equipment.model";
import { TransportTime } from "./transport-time.model";
import { MapMarker } from "./map-marker.model";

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
    // Sale information (populated by backend if active sale exists)
    isOnSale?: boolean;
    saleDiscountPercentage?: number;
    originalPrice?: number;
    saleId?: number;
    saleName?: string;
    mapMarker?: MapMarker | null | undefined;
    playlistId?: string;
}

export enum TourStatus {
    Draft = 0,
    Published = 1,
    Archived = 2,
}