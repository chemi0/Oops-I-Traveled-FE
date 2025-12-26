import { OrderItem } from './order-item.model';

export interface ShoppingCart {
  items: OrderItem[];
  touristId: number;
  couponDiscount: number;
  totalPrice: number;
  couponCode: string | null;
}
