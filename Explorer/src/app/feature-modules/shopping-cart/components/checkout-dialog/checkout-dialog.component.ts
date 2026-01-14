import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ShoppingCartService } from '../../services/shopping-cart.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-checkout-dialog',
  templateUrl: './checkout-dialog.component.html',
  styleUrls: ['./checkout-dialog.component.css']
})
export class CheckoutDialogComponent {
  isBuying = false;
  error: string | null = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { cart: any },
    private dialogRef: MatDialogRef<CheckoutDialogComponent>,
    private cartService: ShoppingCartService,
    private router: Router
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  buy(): void {
    if (!this.data.cart.items.length) return;

    this.isBuying = true;
    this.error = null;

    this.cartService.checkout().subscribe({
      next: (tokens) => {
        this.isBuying = false;
        this.dialogRef.close(true);

        this.router.navigate(['/available-tours']);
      },
      error: (err) => {
        this.isBuying = false;

        let msg = 'Purchase failed. Please try again.';

        if (typeof err?.error === 'string') {
          msg = err.error;
        } else if (err?.error?.message) {
          msg = err.error.message;
        } else if (err?.message) {
          msg = err.message;
        }

        this.error = msg;

        console.error('Checkout error:', err);
      },
    });
  }
}
