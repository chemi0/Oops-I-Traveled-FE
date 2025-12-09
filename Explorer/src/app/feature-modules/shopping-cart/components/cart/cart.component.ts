import { Component, OnInit } from '@angular/core';
import { ShoppingCart } from '../../models/shopping-cart.model';
import { ShoppingCartService } from '../../services/shopping-cart.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {

  cart?: ShoppingCart;

  constructor(private cartService: ShoppingCartService) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartService.getCart().subscribe(cart => {
      this.cart = cart;
    });
  }

  removeItem(tourId: number): void {
    this.cartService.removeFromCart(tourId).subscribe(() => {
      this.loadCart();
    });
  }
}
