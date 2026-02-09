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

  couponCode = '';
  couponMessage: string | null = null;
  couponError: string | null = null;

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

  applyCoupon(): void {
    const code = (this.couponCode || '').trim();
    if (!code) return;

    this.couponMessage = null;
    this.couponError = null;

    this.cartService.applyCoupon(code).subscribe({
      next: () => {
        this.couponMessage = 'Coupon applied.';
        this.cartService.getCart().subscribe();
      },
      error: (err) => {
        // backend ti verovatno vraća poruku u err.error (string) ili err.error.message
        this.couponError =
          err?.error?.message ?? err?.error ?? 'Failed to apply coupon.';
      },
    });
  }

  removeCoupon(): void {
    this.couponMessage = null;
    this.couponError = null;

    this.cartService.removeCoupon().subscribe({
      next: () => {
        this.couponMessage = 'Coupon removed.';
        this.couponCode = '';
        this.cartService.getCart().subscribe();
      },
      error: () => {
        this.couponError = 'Failed to remove coupon.';
      },
    });
  }

  openCheckout(): void {
    if (!this.cart || this.cart.items.length === 0) return;

    this.dialog.open(CheckoutDialogComponent, {
      width: '560px',
      data: { cart: this.cart },
    });
  }
}

