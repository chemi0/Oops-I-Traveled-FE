export interface TourPreference {
  id: number;
  userId: number;
  /** Null if no preference */
  difficulty?: number | null;
  /** Values from 0 to 3, null if no preference */
  walkRating?: number | null;
  /** Values from 0 to 3, null if no preference */
  bicycleRating?: number | null;
  /** Values from 0 to 3, null if no preference */
  carRating?: number | null;
  /** Values from 0 to 3, null if no preference */
  boatRating?: number | null;
  /** Empty / null if no preference */
  preferedTags?: string[] | null;
}
