import { OrderItem } from './order-item.model';

export interface ShoppingCart {
  items: OrderItem[]; // Items with prices (discounted if applicable)
  totalPrice: number; // Total price of all items (with discounts applied)
}
