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
    // Slusaj globalne podatke o korpi
    this.cartService.cart$.subscribe(cart => {
      this.cart = cart ?? undefined;
    });

    // Ucitaj korpu pri prvom ulasku
    this.cartService.getCart().subscribe();
  }

  removeItem(tourId: number): void {
    this.cartService.removeFromCart(tourId).subscribe();
  }
}
