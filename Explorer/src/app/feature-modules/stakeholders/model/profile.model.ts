import { MapMarker } from "../../tour-authoring/model/map-marker.model";

export interface PersonInfo {
    id?: number;
    userId?: number;
    name: string;
    surname: string;
    email: string;
    profileImageUrl?: string;
    biography?: string;
    quote?: string;
}
export interface TouristProfile {
    id?: number;
    username: string,
    name: string,
    email: string,
    surname: string,
    profileImageUrl?: string,
    biography?: string,
    quote?: string,

    totalXp?: number,
    level?: number,

    mapMarkers?: MapMarker[],
    activeMapMarker?: MapMarker,
}

export type Profile = TouristProfile;