export interface Keypoint {
  id?: number,
  tourId?: number,
  title: string,
  description?: string,
  imageUrl?: string,
  secret?: string,
  latitude: number,
  longitude: number,
  sequenceNumber?: number,
  encounter?: KeypointEncounter
}

export interface KeypointEncounter {
  title: string,
  description: string,
  xp: number,
  type: string,
  requirements?: string[]
}