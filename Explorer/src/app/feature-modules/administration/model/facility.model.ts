export interface Facility {
    id?: number;
    name: string;
    latitude: number;
    longitude: number;
    category: number;
    isLocalPlace?: boolean;
    estimatedPrice?: number;
}
