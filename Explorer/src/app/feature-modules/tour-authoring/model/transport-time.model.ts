export interface TransportTime {
    id?: number;
    type: TransportType;
    duration: number;
}

export enum TransportType {
    Unknown = 0,
    Foot = 1,
    Bike = 2,
    Car = 3
}