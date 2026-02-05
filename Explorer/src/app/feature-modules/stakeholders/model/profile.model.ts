import { Blog } from "../../blog/model/blog.model";
import { MapMarker } from "../../tour-authoring/model/map-marker.model";
import { Tour } from "../../tour-authoring/model/tour.model";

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
    userId?: number;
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

    blogs?: Blog[],

    role: string,
}

export interface AuthorProfile {
    userId?: number;
    username: string,
    name: string,
    email: string,
    surname: string,
    profileImageUrl?: string,
    biography?: string,
    quote?: string,

    tours?: Tour[],

    blogs?: Blog[],

    role: string,
}

export type Profile = TouristProfile | AuthorProfile;