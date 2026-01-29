export interface TourSale {
  id: number;
  authorId: number;
  name: string;
  tourIds: number[];
  startDate: Date;
  endDate: Date;
  discountPercentage: number;
}
