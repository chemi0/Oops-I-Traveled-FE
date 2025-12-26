export interface Coupon {
  code: string;
  discountType?: 'Percent' | 'Fixed'; // optional (ako backend ne vraća)
  discountValue?: number;             // optional
}
