export interface Restaurant {
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  city: string;
  cuisineType: string;
  averageRating: number;
  reviewCount: number;
  recommendedDishes: string;
  distanceKm: number;   // dolazi iz back-a
}
