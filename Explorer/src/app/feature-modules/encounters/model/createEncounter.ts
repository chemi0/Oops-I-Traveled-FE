export interface EncounterCreate {
    title: string;
    description: string;
    longitude: number;
    latitude: number;
    xp: number;
    type: string;
    approved: boolean;
    hiddenLatitude?: number;
    hiddenLongitude?: number;
    requiredPeopleCount?: number;
    range?: number;
    requirements?: string[];
    hints?: string[];
    imagePath?: string;
    keypointId?: number;
}