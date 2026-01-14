export interface OrderItem {
  tourId?: number;
  bundleId?: number;
  tourName: string;
  price: number; // This is the actual price (with discount applied if tour is on sale)
}
