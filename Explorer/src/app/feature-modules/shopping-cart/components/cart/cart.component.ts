import { Component, OnInit } from '@angular/core';
import { ShoppingCart } from '../../models/shopping-cart.model';
import { ShoppingCartService } from '../../services/shopping-cart.service';
import { MatDialog } from '@angular/material/dialog';
import { CheckoutDialogComponent } from '../checkout-dialog/checkout-dialog.component';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
})
export class CartComponent implements OnInit {
  cart?: ShoppingCart;

  constructor(
    private cartService: ShoppingCartService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.cartService.cart$.subscribe((cart) => (this.cart = cart ?? undefined));
    this.cartService.getCart().subscribe();
  }

  removeItem(item: any): void {
    if (item.tourId) {
      this.cartService.removeFromCart(item.tourId).subscribe({
        next: () => {
          this.cartService.getCart().subscribe();
        }
      });
    } else if (item.bundleId) {
      this.cartService.removeBundleFromCart(item.bundleId).subscribe({
        next: () => {
          this.cartService.getCart().subscribe();
        }
      });
    }
  }

  openCheckout(): void {
    if (!this.cart || this.cart.items.length === 0) return;

    this.dialog.open(CheckoutDialogComponent, {
      width: '560px',
      data: { cart: this.cart },
    });
  }
}
