export interface Encounter {
    id: number;
    title: string;
    description: string;
    longitude: number;
    latitude: number;
    xp: number;
    status: string;
    type: string;
    requiredPeopleCount?: number;
    range?: number;
    requirements?: string[];
    hints?: string[];
    imagePath?: string;
    hiddenLongitude?: number;
    hiddenLatitude?: number;
    keypointId?: number;
    isInstantComplete?: boolean;
}

export interface ActiveEncounter {
    id: number;
    touristId: number;
    encounterId: number;
    activationTime: Date;
    lastLocationUpdate: Date;
    isWithinRange: boolean;
    encounterTitle: string;
    encounterDescription: string;
    encounterType: string;
    encounterXp: number;
    encounterLatitude: number;
    encounterLongitude: number;
    encounterHiddenLatitude?: number;
    encounterHiddenLongitude?: number;
    encounterImagePath?: string;
    encounterHints?: string[];
    requiredPeopleCount?: number;
    currentPeopleInRange?: number;
    range?: number;
    requirements?: Requirement[];
    isInstantComplete?: boolean;
    xpAwarded?: number;
}

export interface LocationDto {
    latitude: number;
    longitude: number;
}

export interface Requirement {
    id: number;
    activeEncounterId: number;
    description: string;
    isMet: boolean;
}