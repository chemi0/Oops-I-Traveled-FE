export interface PersonEquipment {
    id?: number;
    personId: number;
    equipmentId: number;
    equipment?: Equipment;
}

export interface Equipment {
    id?: number;
    name: string;
    description: string;
}