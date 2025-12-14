export interface TourPurchaseToken {
  tourId: number;
  userId: number;
  purchaseDate: string;
  status: 'Active' | 'Used' | 'Expired';
  isValid?: boolean;
}
