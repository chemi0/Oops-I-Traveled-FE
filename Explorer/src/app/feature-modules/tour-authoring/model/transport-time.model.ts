export interface TransportTime {
    Id: number;
    Type: TransportType;
    Duration: number;
    TourId: number;
}

export enum TransportType {
    Unknown = 0,
    Foot = 1,
    Bike = 2,
    Car = 3
}